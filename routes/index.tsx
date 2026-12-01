import { define } from "../utils.ts";

export default define.page(function Home(ctx) {
  const headers = new Headers();
  headers.set("location", "/clients/");
  return new Response("", {
    status: 303,
    headers,
  });
});
