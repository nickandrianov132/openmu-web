import { api } from "./api";

export const guildApi = api.injectEndpoints({
  endpoints: (builder) => ({
    fetchAllGuilds: builder.query({
      query: () => "/guild",
      providesTags: ["Guilds"],
    }),
    fetchOneGuild: builder.query({
      query: (identifier) => `/guild/${encodeURIComponent(identifier)}`,
      providesTags: (result, error, identifier) => [{ type: "Guilds", id: identifier }],
    }),
  }),
});

export const { useFetchAllGuildsQuery, useFetchOneGuildQuery } = guildApi;
