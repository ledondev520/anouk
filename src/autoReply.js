function unsubscribePrompt(email) {
    return `Generate a polite email reply requesting to unsubscribe from the newsletter or mailing list.
    The original email subject was: "${email.subject}"
    It was sent from: ${email.from}`;
}

function acknowledgementPrompt(email) {
    return `Generate a brief email reply acknowledging receipt of an order confirmation.
    The original email subject was: "${email.subject}"
    It was sent from: ${email.from}`;
}

export async function generateUnsubscribeReply(email, generateReply) {
    return generateReply(unsubscribePrompt(email), email.id, 'auto_unsubscribe');
}

export async function generateAcknowledgementReply(email, generateReply) {
    return generateReply(acknowledgementPrompt(email), email.id, 'auto_acknowledgement');
}
