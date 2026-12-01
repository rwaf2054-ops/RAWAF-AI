
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/chat") {
      return new Response("Not Found", { status: 404 });
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405 }
      );
    }

    if (!env.AI) {
      return Response.json(
        { error: "AI binding is not configured yet" },
        { status: 503 }
      );
    }

    try {
      const body = await request.json();
      const message = body.message;

      if (
        typeof message !== "string" ||
        !message.trim() ||
        message.length > 10000
      ) {
        return Response.json(
          { error: "الرجاء إدخال رسالة صحيحة" },
          { status: 400 }
        );
      }

      const result = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct",
        {
          messages: [
            {
              role: "system",
              content: "أنت RAWAF AI، مساعد ذكي تجيب باللغة العربية أو لغة المستخدم، وتساعد في التعلم والكتابة والبرمجة."
            },
            {
              role: "user",
              content: message
            }
          ]
        }
      );

      return Response.json({
        reply: result.response
      });

    } catch (error) {
      return Response.json(
        { error: "حدث خطأ أثناء تشغيل المساعد" },
        { status: 500 }
      );
    }
  }
};
