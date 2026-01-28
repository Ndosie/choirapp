export const encodeEmail = (email) => {
  if (!email) return '';
  return email.replace(/\./g, ','); // Replace '.' with ',' or any other allowed char
};

export const decodeEmail = (encodedEmail) => {
  if (!encodedEmail) return '';
  return encodedEmail.replace(/,/g, '.');
};