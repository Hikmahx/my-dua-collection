/** What the phone is connected to, as far as sync cares. */
export interface Connection {
  /** There is an internet connection. */
  online: boolean
  /** It is Wi-Fi (not mobile data). */
  wifi: boolean
}

/**
 * Is the phone online, and on Wi-Fi?
 *
 * PLACEHOLDER: it says online and on Wi-Fi, so sync can be tried before a network library is added. To make "Wi-Fi
 * only" and "sync when the internet comes back" real, run `npx expo install expo-network` and use it here (check its
 * docs for the exact names):
 *
 *   import * as Network from 'expo-network'
 *   const toConnection = (state: Network.NetworkState): Connection => ({
 *     online: !!state.isConnected && state.isInternetReachable !== false,
 *     wifi: state.type === Network.NetworkStateType.WIFI,
 *   })
 *   getConnection = async () => toConnection(await Network.getNetworkStateAsync())
 *   subscribeToConnection = (listener) => {
 *     const subscription = Network.addNetworkStateListener((state) => listener(toConnection(state)))
 *     return () => subscription.remove()
 *   }
 *
 * Nothing outside this file changes.
 */
export async function getConnection(): Promise<Connection> {
  return { online: true, wifi: true }
}

/** Calls `listener` whenever the connection changes. Returns a function that stops listening. PLACEHOLDER: never calls it. */
export function subscribeToConnection(listener: (connection: Connection) => void): () => void {
  void listener
  return () => {}
}
