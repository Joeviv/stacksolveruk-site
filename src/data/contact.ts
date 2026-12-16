// Where the contact form sends enquiries: our own endpoint in AWS London (infra/contact-form.yaml), which emails them
// to our mailbox through Amazon SES. Paste the stack's "Endpoint" output here and add its host to connect-src in
// customHttp.yml. While it is empty the form is replaced by a plain email link, so nothing goes to a third party.
export const CONTACT_ENDPOINT = 'https://ginotxppqc.execute-api.eu-west-2.amazonaws.com/contact';
export const CONTACT_EMAIL = 'hello@stacksolveruk.com';
