export const config = {
  runtime: 'edge',
};

/**
 * 智谱AI GLM-4V 多模态大模型服务
 * 支持图片识别和文字生成
 * 官网：https://open.bigmodel.cn/
 */

// 智谱AI API配置
const ZHIPU_API_BASE = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

// API密钥配置（写死在代码中）
const ZHIPU_API_KEY = '5088b3fe0b064be4a738dad2ab044c03.nU9tDzQ5WTxLX9oV';
const QWEN_API_KEY = 'sk-your-qwen-api-key-here'; // 请替换为你的通义千问API密钥
/**
 * 调用智谱AI GLM-4V模型
 * @param {string} prompt - 文本提示
 * @param {Array} images - 图像数据数组，base64编码
 * @param {Object} options - 其他选项
 * @returns {Promise} API响应
 */
async function callZhipuAI(prompt, images = [], options = {}) {
  try {
    // 构建消息内容
    const content = [];
    
    // 添加文本内容
    if (prompt) {
      content.push({
        type: "text",
        text: prompt
      });
    }
    
    // 添加图片内容
    if (images && images.length > 0) {
      images.forEach(image => {
        content.push({
          type: "image_url",
          image_url: {
            url: image.startsWith('data:') ? image : `data:image/jpeg;base64,${image}`
          }
        });
      });
    }
    
    // 构建请求体
    const requestBody = {
      model: options.model || "GLM-4.5V", // 默认使用GLM-4V Plus模型
      messages: [
        {
          role: "user",
          content: content
        }
      ],
      temperature: options.temperature || 0.7,
      max_tokens: options.max_tokens || 2048,
      stream: false
    };
    
    // 发送请求
    const response = await fetch(ZHIPU_API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ZHIPU_API_KEY}`
      },
      body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`智谱AI API请求失败 (${response.status}): ${errorText}`);
    }
    
    const data = await response.json();
    console.log(data);
    // 提取响应内容
    const text = data.choices?.[0]?.message?.content || "未获取到响应内容";
    
    return {
      success: true,
      data: text,
      usage: data.usage || null
    };
  } catch (error) {
    console.error("智谱AI API调用错误:", error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 调用通义千问VL模型（阿里云）
 * @param {string} prompt - 文本提示
 * @param {Array} images - 图像数据数组
 * @param {Object} options - 其他选项
 * @returns {Promise} API响应
 */
async function callQwenVL(prompt, images = [], options = {}) {
  try {
    // 构建消息内容
    const content = [];
    
    // 添加图片内容
    if (images && images.length > 0) {
      images.forEach(image => {
        content.push({
          image: image.startsWith('data:') ? image : `data:image/jpeg;base64,${image}`
        });
      });
    }
    
    // 添加文本内容
    if (prompt) {
      content.push({
        text: prompt
      });
    }
    
    const requestBody = {
      model: options.model || "qwen-vl-plus",
      input: {
        messages: [
          {
            role: "user",
            content: content
          }
        ]
      },
      parameters: {
        result_format: "message"
      }
    };
    
    const response = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${QWEN_API_KEY}`
      },
      body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`通义千问VL API请求失败 (${response.status}): ${errorText}`);
    }
    
    const data = await response.json();
    const text = data.output?.choices?.[0]?.message?.content?.[0]?.text || "未获取到响应内容";
    
    return {
      success: true,
      data: text,
      usage: data.usage || null
    };
  } catch (error) {
    console.error("通义千问VL API调用错误:", error);
    return {
      success: false,
      error: error.message
    };
  }
}

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ 
        error: '仅支持POST请求',
        usage: '请使用POST方法发送请求'
      }),
      {
        status: 405,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  try {
    // 解析请求体
    const text = await req.text();
    
    if (!text) {
      return new Response(
        JSON.stringify({ 
          error: '请求体为空',
          example: {
            provider: "zhipu", // 或 "qwen"
            prompt: "请描述这张图片",
            images: ["base64编码的图片数据"],
            apiKey: "你的API密钥"
          }
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }
    
    const body = JSON.parse(text);
    const { provider = "zhipu", prompt, images = [], options = {} } = body;
    
    if (!prompt && (!images || images.length === 0)) {
      return new Response(
        JSON.stringify({ 
          error: '请提供文本提示或图片',
          note: '至少需要提供prompt文本或images图片数组中的一个'
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }
    
    let result;
    
    // 根据provider选择对应的AI服务
    switch (provider.toLowerCase()) {
      case 'zhipu':
      case 'glm':
        result = await callZhipuAI(prompt, images, options);
        break;
      case 'qwen':
      case 'tongyi':
        result = await callQwenVL(prompt, images, options);
        break;
      default:
        return new Response(
          JSON.stringify({ 
            error: '不支持的AI服务提供商',
            supported: ['zhipu', 'qwen'],
            received: provider
          }),
          {
            status: 400,
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
          }
        );
    }
    
    return new Response(
      JSON.stringify({
        ...result,
        provider: provider,
        timestamp: new Date().toISOString()
      }),
      {
        status: result.success ? 200 : 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
    
  } catch (error) {
    console.error("请求处理错误:", error);
    return new Response(
      JSON.stringify({ 
        error: '服务器内部错误',
        details: error.message
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}