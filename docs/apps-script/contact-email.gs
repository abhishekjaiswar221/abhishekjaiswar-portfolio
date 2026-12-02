/* Emails each enquiry from the site's contact form, from your own Google
   account. This runs on Google Apps Script, not in the site.

   Set up once:
   1. At https://script.google.com, make a new project and paste this file in.
   2. Make a secret:
        node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   3. In Project Settings, under Script Properties, add SECRET with that value.
      Add TO as well to send to an address other than this account's.
   4. In the editor, choose sendTest and press Run. Allow it to send email, then
      check that the test arrived.
   5. Deploy, New deployment, type Web app. Execute as: Me. Who has access:
      Anyone. Copy the web app address, which ends in /exec.
   6. In apps/web/.env.local, set CONTACT_EMAIL_URL to that address and
      CONTACT_EMAIL_SECRET to the secret. Restart the site.

   After editing the script, use Deploy, Manage deployments, and give the same
   deployment a new version, so the address stays the same. */

function doPost(event) {
  var secret = PropertiesService.getScriptProperties().getProperty("SECRET");
  var data;
  try {
    data = JSON.parse(event.postData.contents);
  } catch (error) {
    return answer(false);
  }
  if (!secret || !data || data.secret !== secret) return answer(false);
  send(data);
  return answer(true);
}

function sendTest() {
  send({
    name: "Test",
    email: Session.getEffectiveUser().getEmail(),
    project: "If you can read this, enquiry emails work.",
  });
}

function send(data) {
  var to =
    PropertiesService.getScriptProperties().getProperty("TO") ||
    Session.getEffectiveUser().getEmail();
  var name = String(data.name).replace(/\s+/g, " ");
  /* plain text only: the words come from a stranger */
  MailApp.sendEmail({
    to: to,
    replyTo: String(data.email),
    name: "Portfolio enquiry",
    subject: "New enquiry from " + name,
    body:
      "Name: " + name + "\n" +
      "Email: " + data.email + "\n\n" +
      data.project + "\n",
  });
}

function answer(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(
    ContentService.MimeType.JSON,
  );
}
