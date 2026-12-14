export default {
  fetch(): Response {
    return Response.json(
      { message: 'The account portal API has not been deployed yet.' },
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store' }
      }
    );
  }
};
