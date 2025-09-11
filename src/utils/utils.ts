import fs from 'fs/promises';
import path from 'path';

export async function loadTemplate(templateName: string, replacements: Record<string, string>): Promise<string> {
    const templatePath = path.join(__dirname, '..', 'templates', `${templateName}.md`);
    let content = await fs.readFile(templatePath, 'utf-8');

    for (const [key, value] of Object.entries(replacements)) {
        content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }

    return content;
}
