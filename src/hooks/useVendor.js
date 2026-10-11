import { useOutletContext } from 'react-router'

// The stall's data and actions, shared by every /vendor page through
// VendorLayout.
export const useVendor = () => useOutletContext()
