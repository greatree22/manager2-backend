"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = void 0;
const utils_1 = require("./utils");
const axios_1 = __importDefault(require("axios"));
const emailAPIUrl = process.env.EMAIL_API_URL || '';
function sendEmail(emailData) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const textBody = yield (0, utils_1.loadTemplate)(emailData.templateName, emailData.templateData);
            console.warn('email Request body:', Object.assign(Object.assign({}, emailData), { textBody }));
            const response = yield axios_1.default.post(`${emailAPIUrl}/services-aws/api/v1/aws/ses/sendEmail`, Object.assign(Object.assign({}, emailData), { textBody }), {
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (response.status === 200) {
                console.log('Email sent successfully');
                return true;
            }
            else {
                console.error('Failed to send email:', response.status, response.data);
                return false;
            }
        }
        catch (error) {
            console.error('Error sending email:', error);
            return false;
        }
    });
}
exports.sendEmail = sendEmail;
//# sourceMappingURL=emailService.js.map