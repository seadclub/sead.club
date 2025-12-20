export async function onRequestPost(context) {
    try {
        const data = await context.request.json();
        
        // Get credentials from environment variables
        const TELEGRAM_BOT_TOKEN = context.env.TELEGRAM_BOT_TOKEN;
        const TELEGRAM_CHAT_ID = context.env.TELEGRAM_CHAT_ID;

        // Validate required fields
        if (!data.name || !data.email || !data.subject || !data.message) {
            return new Response(JSON.stringify({ error: 'Missing required fields' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Clean up telegram username
        const telegramUsername = data.telegram 
            ? '@' + data.telegram.replace(/^@/, '') 
            : 'Not provided';

        // Format message for Telegram
        const message = 
            '📬 *New Contact Form Message*\n\n' +
            '👤 *Name:* ' + data.name + '\n' +
            '📧 *Email:* ' + data.email + '\n' +
            '💬 *Telegram:* ' + telegramUsername + '\n' +
            '📋 *Subject:* ' + data.subject + '\n\n' +
            '*Message:*\n' + data.message;

        // Send to Telegram
        const telegramResponse = await fetch(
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

        const result = await telegramResponse.json();

        if (!telegramResponse.ok || !result.ok) {
            throw new Error(result.description || 'Failed to send to Telegram');
        }

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Error:', error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
