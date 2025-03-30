// queries.js
import { useQuery, useMutation, useQueryClient } from 'react-query';
import config from '../config';

// Helper: BASE_URL is passed as an argument to each function.
export const fetchWeather = async ({ queryKey }) => {
  const [, { latitude, longitude }] = queryKey;
  // Ensure we have a valid API key - use config or fallback to a hardcoded value
  const apiKey = config.WEATHERBIT_API_KEY || '83352ac66ce940acb72782cbe941797c';
  
  console.log('Using API key:', apiKey);
  
  const response = await fetch(
    `https://api.weatherbit.io/v2.0/current?lat=${latitude}&lon=${longitude}&key=${apiKey}&include=minutely`
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch weather');
  }
  return data.data[0];
};

export const useWeather = (latitude, longitude) => {
  return useQuery(['weather', { latitude, longitude }], fetchWeather, {
    enabled: !!latitude && !!longitude,
    refetchInterval: 60000, // refetch every minute, for example
  });
};

export const fetchFriends = async ({ queryKey }) => {
  const [, { currentUsername, BASE_URL }] = queryKey;
  const response = await fetch(
    `${BASE_URL}/api/friendship/friends/${currentUsername}`
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch friends');
  }
  return data.friends || [];
};

export const useFriends = (currentUsername, BASE_URL) => {
  return useQuery(
    ['friends', { currentUsername, BASE_URL }],
    async () => {
      const response = await fetch(
        `${BASE_URL}/api/friendship/friends/${currentUsername}`
      );
      if (!response.ok) {
        // Throw an error so that React Query doesn't cache stale data
        throw new Error('Friends not found');
      }
      const data = await response.json();
      return data.friends || [];
    },
    {
      enabled: !!currentUsername,
      retry: true,
      refetchOnWindowFocus: true,
      refetchInterval: 60000,
    }
  );
};

export const pushUser = async ({ payload, BASE_URL, authToken }) => {
  console.log('pushUser API URL:', BASE_URL);
  const response = await fetch(`${BASE_URL}/api/user_account/profile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to push user');
  }
  return data;
};

export const usePushUser = (BASE_URL, authToken) => {
  const queryClient = useQueryClient();
  return useMutation(payload => pushUser({ payload, BASE_URL, authToken }), {
    onSuccess: () => {
      // Invalidate friends query so that any changes (like accepted requests) are refetched.
      queryClient.invalidateQueries('friends');
    },
  });
};

export const fetchFriendRequests = async ({ queryKey }) => {
  const [, { username, BASE_URL, authToken }] = queryKey;
  const response = await fetch(
    `${BASE_URL}/api/friendship/requests/${username}`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch friend requests');
  }
  return data.requests || [];
};

export const useFriendRequests = (username, BASE_URL, authToken) => {
  return useQuery(
    ['friendRequests', { username, BASE_URL, authToken }],
    fetchFriendRequests,
    {
      enabled: !!username && !!authToken,
      refetchOnWindowFocus: true,
      refetchInterval: 60000,
      retry: false,
    }
  );
};

export const acceptFriendRequest = async ({
  senderUsername,
  friendUsername,
  BASE_URL,
  authToken,
}) => {
  const response = await fetch(
    `${BASE_URL}/api/friendship/accept/${senderUsername}+${friendUsername}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to accept friend request');
  }
  return data;
};

export const rejectFriendRequest = async ({
  senderUsername,
  friendUsername,
  BASE_URL,
  authToken,
}) => {
  const response = await fetch(
    `${BASE_URL}/api/friendship/reject/${senderUsername}+${friendUsername}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to reject friend request');
  }
  return data;
};
  
export const useUpdateFriendRequest = (BASE_URL, authToken) => {
  const queryClient = useQueryClient();
  const acceptMutation = useMutation(
    (payload) => acceptFriendRequest({ ...payload, BASE_URL, authToken }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('friendRequests');
      },
    }
  );

  const rejectMutation = useMutation(
    (payload) => rejectFriendRequest({ ...payload, BASE_URL, authToken }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('friendRequests');
      },
    }
  );

  return { acceptMutation, rejectMutation };
};

export const useCreateGroup = (BASE_URL, authToken, username) => {
  const qc = useQueryClient();
  return useMutation(
    groupName =>
      fetch(`${BASE_URL}/api/group/post`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ group_name: groupName }),
      }).then(r => r.json()),
    { onSuccess: () => qc.invalidateQueries(['userGroups', username]) }
  );
};

export const useCreateGroupInvite = (BASE_URL, authToken, username) => {
  const qc = useQueryClient();
  return useMutation(
    ({ group_id, sender, invitee }) =>
      fetch(`${BASE_URL}/api/group/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ group_id, sender, invitee }),
      }).then(r => r.json()),
    { onSuccess: () => qc.invalidateQueries(['groupInvites', username]) }
  );
};

export const useGroupInvites = (username, BASE_URL, authToken) =>
  useQuery(
    ['groupInvites', username],
    () =>
      fetch(`${BASE_URL}/api/group/invites/${username}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      }).then(r => r.json().then(j => j.invites)),
    { enabled: !!username && !!authToken }
  );

export const useRespondGroupInvite = (BASE_URL, authToken, username) => {
  const qc = useQueryClient();
  return {
    accept: useMutation(
      id =>
        fetch(`${BASE_URL}/api/group/invite/${id}/accept`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${authToken}` },
        }),
      { onSuccess: () => qc.invalidateQueries(['groupInvites', username]) }
    ),
    reject: useMutation(
      id =>
        fetch(`${BASE_URL}/api/group/invite/${id}/reject`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        }),
      { onSuccess: () => qc.invalidateQueries(['groupInvites', username]) }
    ),
  };
};

export const useUserGroups = (username, BASE_URL, authToken) =>
  useQuery(
    ['userGroups', username],
    () =>
      fetch(`${BASE_URL}/api/group/user/${username}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      }).then(r => r.json().then(j => j.groups)),
    { enabled: !!username && !!authToken }
  );
