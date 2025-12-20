export async function onRequestPost(context) {
    try {
        const data = await context.request.json();
        
        // Get credentials from environment variables
        const TELEGRAM_BOT_TOKEN = context.env.TELEGRAM_BOT_TOKEN;
        const TELEGRAM_CHAT_ID = context.env.TELEGRAM_CHAT_ID;

        // Validate required fields
        if (!data.name || !data.email || !data.major || !data.year || 
            !data.experience || !data.interests || !data.why) {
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
        let message = 
            '🎓 *New SEAD Club Application*\n\n' +
            '👤 *Name:* ' + data.name + '\n' +
            '📧 *Email:* ' + data.email + '\n' +
            '💬 *Telegram:* ' + telegramUsername + '\n' +
            '📚 *Major:* ' + data.major + '\n' +
            '🎯 *Year:* ' + data.year + '\n' +
            '💻 *Experience:* ' + data.experience + '\n\n' +
            '*Interests:*\n' + data.interests + '\n\n' +
            '*Why Join:*\n' + data.why;

        if (data.projects) {
            message += '\n\n*Projects/Ideas:*\n' + data.projects;
        }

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
