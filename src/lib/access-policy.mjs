export const reviewerEmail = "info@nrmlsss.com";

export function isReviewer(user) {
  return user?.emailVerified === true && user.email?.toLowerCase() === reviewerEmail;
}

export function mayEnter(user, request) {
  return isReviewer(user) || (user?.emailVerified === true &&
    request?.status === "approved" && request.userId === user.id && request.email === user.email);
}
