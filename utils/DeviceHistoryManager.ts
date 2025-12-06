import AsyncStorage from '@react-native-async-storage/async-storage';
import { BleDevice } from '../ble/index';

export interface DeviceHistoryEntry {
  id: string;
  name?: string;
  localName?: string;
  lastConnected: number;
  connectionCount: number;
}

const DEVICE_HISTORY_KEY = 'ble_device_history';
const MAX_HISTORY_SIZE = 20;

export class DeviceHistoryManager {
  /**
   * Save device to history after successful connection
   */
  static async saveDevice(device: BleDevice): Promise<void> {
    try {
      const history = await this.getDeviceHistory();
      
      // Find existing entry or create new one
      const existingIndex = history.findIndex(entry => entry.id === device.id);
      
      if (existingIndex >= 0) {
        // Update existing entry
        history[existingIndex].lastConnected = Date.now();
        history[existingIndex].connectionCount += 1;
        history[existingIndex].name = device.name || history[existingIndex].name;
        history[existingIndex].localName = device.localName || history[existingIndex].localName;
      } else {
        // Add new entry
        const newEntry: DeviceHistoryEntry = {
          id: device.id,
          name: device.name || undefined,
          localName: device.localName || undefined,
          lastConnected: Date.now(),
          connectionCount: 1,
        };
        history.unshift(newEntry);
      }

      // Sort by last connected (most recent first) and limit size
      history.sort((a, b) => b.lastConnected - a.lastConnected);
      const trimmedHistory = history.slice(0, MAX_HISTORY_SIZE);

      await AsyncStorage.setItem(DEVICE_HISTORY_KEY, JSON.stringify(trimmedHistory));
    } catch (error) {
      console.error('DeviceHistoryManager: Failed to save device:', error);
    }
  }

  /**
   * Get all device history entries
   */
  static async getDeviceHistory(): Promise<DeviceHistoryEntry[]> {
    try {
      const historyData = await AsyncStorage.getItem(DEVICE_HISTORY_KEY);
      return historyData ? JSON.parse(historyData) : [];
    } catch (error) {
      console.error('DeviceHistoryManager: Failed to load device history:', error);
      return [];
    }
  }

  /**
   * Convert history entries to BleDevice objects for UI display
   */
  static async getHistoricalDevices(): Promise<BleDevice[]> {
    try {
      const history = await this.getDeviceHistory();
      return history.map(entry => ({
        id: entry.id,
        name: entry.name || entry.localName || 'Unknown Device',
        localName: entry.localName,
        isConnected: false, // Historical devices are not connected by default
        serviceUUIDs: undefined,
        manufacturerData: undefined,
        txPowerLevel: undefined,
        solicitedServiceUUIDs: undefined,
        overflowServiceUUIDs: undefined,
        scanInfo: {
          rssi: 0,
          isEnableConnect: true,
        },
      }));
    } catch (error) {
      console.error('DeviceHistoryManager: Failed to convert historical devices:', error);
      return [];
    }
  }

  /**
   * Clear all device history
   */
  static async clearHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(DEVICE_HISTORY_KEY);
    } catch (error) {
      console.error('DeviceHistoryManager: Failed to clear history:', error);
    }
  }

  /**
   * Get formatted time since last connection
   */
  static getTimeSinceLastConnection(timestamp: number): string {
    const now = Date.now();
    const diffMs = now - timestamp;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else {
      return 'Recently';
    }
  }
}
