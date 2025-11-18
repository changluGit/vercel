export const config = {
  runtime: 'edge',
};

/**
 * AI服务使用示例和测试接口
 * 提供调用示例和简单的测试功能
 */

export default async function handler(req) {
  if (req.method === 'GET') {
    // 返回使用说明和示例
    const examples = {
      service_info: {
        name: "国内大模型图片识别与文字生成服务",
        endpoint: "/api/zhipu-ai",
        supported_providers: ["zhipu", "qwen"],
        description: "支持智谱AI GLM-4V和阿里云通义千问VL多模态大模型"
      },
      api_keys: {
        zhipu: {
          website: "https://open.bigmodel.cn/",
          description: "智谱AI开放平台，注册即可获得免费额度",
          free_quota: "每月免费调用额度"
        },
        qwen: {
          website: "https://dashscope.aliyuncs.com/",
          description: "阿里云灵积模型服务，提供免费试用",
          free_quota: "新用户免费额度"
        }
      },
      usage_examples: {
        text_generation: {
          description: "纯文字生成",
          request: {
            method: "POST",
            url: "/api/zhipu-ai",
            body: {
              provider: "zhipu",
              prompt: "请写一首关于春天的诗"
            }
          }
        },
        image_recognition: {
          description: "图片识别和描述",
          request: {
            method: "POST",
            url: "/api/zhipu-ai",
            body: {
              provider: "zhipu",
              prompt: "请详细描述这张图片的内容",
              images: ["data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ..."]
            }
          }
        },
        image_analysis: {
          description: "图片分析（使用通义千问）",
          request: {
            method: "POST",
            url: "/api/zhipu-ai",
            body: {
              provider: "qwen",
              prompt: "分析这张图片中的物体和场景",
              images: ["base64_encoded_image_data"],
              options: {
                model: "qwen-vl-plus",
                temperature: 0.7
              }
            }
          }
        },
        multi_image: {
          description: "多图片对比分析",
          request: {
            method: "POST",
            url: "/api/zhipu-ai",
            body: {
              provider: "zhipu",
              prompt: "比较这两张图片的异同点",
              images: [
                "data:image/jpeg;base64,image1_data...",
                "data:image/jpeg;base64,image2_data..."
              ],
              options: {
                model: "glm-4v-plus",
                max_tokens: 2048
              }
            }
          }
        }
      },
      response_format: {
        success: {
          success: true,
          data: "AI模型的响应内容",
          usage: {
            prompt_tokens: 100,
            completion_tokens: 200,
            total_tokens: 300
          },
          provider: "zhipu",
          timestamp: "2024-01-01T00:00:00.000Z"
        },
        error: {
          success: false,
          error: "错误描述",
          provider: "zhipu",
          timestamp: "2024-01-01T00:00:00.000Z"
        }
      },
      curl_examples: {
        text_only: `curl -X POST "http://localhost:3000/api/zhipu-ai" \\
  -H "Content-Type: application/json" \\
  -d '{
    "provider": "zhipu",
    "prompt": "请介绍一下人工智能的发展历程"
  }'`,
        with_image: `curl -X POST "http://localhost:3000/api/zhipu-ai" \\
  -H "Content-Type: application/json" \\
  -d '{
    "provider": "zhipu",
    "prompt": "这张图片显示了什么？",
    "images": ["data:image/jpeg;base64,/9j/4AAQSkZJRg..."]
  }'`
      },
      tips: [
        "图片需要转换为base64编码格式",
        "支持多种图片格式：JPEG、PNG、GIF、WebP等",
        "单次请求建议图片数量不超过4张",
        "智谱AI GLM-4V在图片理解方面表现优秀",
        "通义千问VL在中文场景下效果更佳",
        "建议根据具体需求选择合适的模型"
      ]
    };

    return new Response(
      JSON.stringify(examples, null, 2),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  if (req.method === 'POST') {
    // 简单的测试功能
    try {
      const text = await req.text();
      const body = JSON.parse(text);
      
      if (body.test === 'connectivity') {
        return new Response(
          JSON.stringify({
            status: 'ok',
            message: '服务连接正常',
            timestamp: new Date().toISOString(),
            available_endpoints: [
              '/api/zhipu-ai - 主要AI服务接口',
              '/api/ai-example - 使用示例和测试接口'
            ]
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
          }
        );
      }

      return new Response(
        JSON.stringify({
          error: '未知的测试类型',
          supported_tests: ['connectivity'],
          example: {
            test: 'connectivity'
          }
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );

    } catch (error) {
      return new Response(
        JSON.stringify({
          error: '请求解析失败',
          details: error.message
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }
  }

  return new Response(
    JSON.stringify({ 
      error: '不支持的请求方法',
      supported_methods: ['GET', 'POST'],
      note: 'GET方法获取使用说明，POST方法进行测试'
    }),
    {
      status: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    }
  );
}