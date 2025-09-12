export const config = {
  runtime: 'edge',
};

// 定义API密钥数组
const API_KEYS = [
  "AIzaSyBh8wb3ICfJe4jEsiMqrm7D-uLaWqofclw",
  "AIzaSyBli1QIqr2ETk8I_cvBgFun1yATt2paW5E"
];

// 定义模型名称
const MODEL_NAME = "gemini-2.0-flash";

/**
 * 通用调用Gemini API的方法
 * @param {string} prompt - 文本提示
 * @param {Array} images - 图像数据数组，每个元素包含data（base64编码）和mimeType属性
 * @param {Object} options - 其他选项，如模型名称等
 * @returns {Promise} Gemini API响应
 */
async function callGeminiAPI(prompt, images = [], options = {}) {
  try {
    // 随机选择一个API密钥
    const apiKey = API_KEYS[Math.floor(Math.random() * API_KEYS.length)];
    
    // 默认使用gemini-2.0-flash模型
    const modelName = options.model || MODEL_NAME;
    
    // 构建API URL
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;
    
    // 构建请求体
    const requestBody = {
      contents: []
    };
    
    // 添加图像内容（底图）
    if (images && images.length > 0) {
      const imageParts = images.map(image => ({
        inlineData: {
          data: image.data,
          mimeType: image.mimeType || "image/jpeg"
        }
      }));
      
      requestBody.contents.push({
        parts: imageParts
      });
    }
    
    // 添加文本内容（提示词）
    if (prompt) {
      requestBody.contents.push({
        parts: [
          {
            text: prompt
          }
        ]
      });
    }
    
    // 发送请求到Gemini API
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey
      },
      body: JSON.stringify(requestBody)
    });
    
    // 检查响应状态
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }
    
    // 解析响应
    const data = await response.json();
    
    // 提取文本响应
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response text found";
    
    return {
      success: true,
      data: text
    };
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return {
      success: false,
      error: error.message
    };
  }
}

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed, please use POST' }),
      {
        status: 405,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    // 解析请求体
    let prompt, images, options;
    try {
      // 在Edge Runtime中，我们需要先获取文本内容，然后解析JSON
      const text = await req.text();
      
      // 检查请求体是否为空
      if (!text) {
        return new Response(
          JSON.stringify({ error: 'Request body is empty' }),
          {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }
      
      // 解析JSON
      const body = JSON.parse(text);
      prompt = body.prompt;
      images = body.images || [];
      options = body.options || {};
    } catch (jsonError) {
      console.error("Error parsing JSON:", jsonError);
      return new Response(
        JSON.stringify({ 
          error: 'Invalid JSON in request body',
          details: jsonError.message
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
    
    // 调用Gemini API
    const result = await callGeminiAPI(prompt, images, options);
    
    // 返回结果
    return new Response(
      JSON.stringify(result),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error("Error processing request:", error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
