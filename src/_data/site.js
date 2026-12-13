const measurementId = process.env.GA4_MEASUREMENT_ID?.trim();
if (measurementId && !/^G-[A-Z0-9]+$/.test(measurementId)) {
  throw new Error("GA4_MEASUREMENT_ID에는 G-로 시작하는 웹 스트림 측정 ID를 입력하세요.");
}

export default {
  title: "Q07K.dev Blog",
  author: "Q07K",
  profile: "https://github.com/Q07K",
  measurementId,
  comments: process.env.GISCUS_ENABLED === "true",
  url: "https://q07k.github.io/q07k-dev-blog/"
};
