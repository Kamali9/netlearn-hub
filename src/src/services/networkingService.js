import routerData from "../data/networking/router.json";

const localTopics = {
  router: routerData,
};

export const getNetworkingTopic = async (topicId) => {
  // Initially use local JSON
  return localTopics[topicId] || null;
};

//when we use API
// export const getNetworkingTopic = async (topicId) => {
//   const response = await fetch(
//     `/api/networking/topics/${topicId}`
//   );

//   if (!response.ok) {
//     throw new Error("Unable to load topic");
//   }

//   return response.json();
// };