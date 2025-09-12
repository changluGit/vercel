export const config = {
  runtime: 'edge',
};

export default function(req, res) {
  return new Response("nihao,大官人", {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}