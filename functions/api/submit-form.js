// functions/api/submit-form.js

export async function onRequestPost(context) {
  const { request, env } = context;
  
  // Get credentials from environment variables
  const TELEGRAM_BOT_TOKEN = env.TELEGRAM_BOT_TOKEN;
  const TELEGRAM_CHAT_ID = env.TELEGRAM_CHAT_ID;

  // Enable CORS
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  // Handle preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data = await request.json();
    
    // Determine form type and format message accordingly
    let message;
    
    if (data.formType === 'join') {
      message = `
🎓 *New SEAD Club Application*

👤 *Name:* ${data.name}
📧 *Email:* ${data.email}
💬 *Telegram:* ${data.telegram || 'Not provided'}
📚 *Major:* ${data.major}
🎯 *Year:* ${data.year}
💻 *Experience:* ${data.experience}

*Interests:*
${data.interests}

*Why Join:*
${data.why}

${data.projects ? `*Projects/Ideas:*\n${data.projects}` : ''}
      `.trim();
    } else if (data.formType === 'contact') {
      message = `
📬 *New Contact Form Message*

👤 *Name:* ${data.name}
📧 *Email:* ${data.email}
💬 *Telegram:* ${data.telegram || 'Not provided'}
📋 *Subject:* ${data.subject}

*Message:*
${data.message}
      `.trim();
    } else {
      throw new Error('Invalid form type');
    }

    // Send to Telegram
    const response = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: 'Markdown'
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.description || 'Failed to send to Telegram');
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Form submitted successfully' }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
}
