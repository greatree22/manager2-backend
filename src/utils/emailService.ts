import { loadTemplate } from './utils';
import axios from 'axios';

interface EmailData {
    from: string;
    to: string[];
    cc: string[];
    bcc: string[];
    subject: string;
    templateName: string;
    templateData: Record<string, string>;
}

const emailAPIUrl = process.env.EMAIL_API_URL || '';

export async function sendEmail(emailData: {
    cc: any[];
    bcc: any[];
    htmlBody: string;
    templateName: string;
    subject: string;
    templateData: { name: string };
    from: any;
    to: string[]
}): Promise<boolean> {
    try {
        const textBody = await loadTemplate(emailData.templateName, emailData.templateData);
        console.warn('email Request body:', {
            ...emailData,
            textBody,
        });
        const response = await axios.post(`${emailAPIUrl}/services-aws/api/v1/aws/ses/sendEmail`, {
            ...emailData,
            textBody,
            },{
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (response.status === 200) {
            console.log('Email sent successfully');
            return true;
        } else {
            console.error('Failed to send email:', response.status, response.data);
            return false;
        }
    } catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
}
