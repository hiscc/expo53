import { useState, useEffect, useCallback } from 'react';
import { Alert, Platform, PermissionsAndroid } from 'react-native';
import {
  BleClient,
  BleProtocolService,
  DeviceInfoService,
  FileTransferService,
  BleDevice,
  DeviceInfo,
  ActivationStatus,
  BleError,
  ConnectionState,
  BLE_UUIDS
} from '../ble/index';

interface BleState {
  isScanning: boolean;
  isConnected: boolean;
  connectedDevice: BleDevice | null;
  deviceInfo: DeviceInfo | null;
  version: string;
  isActivated: boolean;
  transferProgress: number;
  isTransferring: boolean;
  logs: string[];
  discoveredDevices: BleDevice[];
  loading: {
    connecting: boolean;
    querying: boolean;
    transferring: boolean;
  };
  error: string | null;
}

const MAX_LOGS = 100;

export const useBleExplorer = () => {
  const bleClient = BleClient.getInstance();
  const deviceInfoService = DeviceInfoService.getInstance();
  const fileTransferService = FileTransferService.getInstance();
  const protocolService = BleProtocolService.getInstance();

  const [state, setState] = useState<BleState>({
    isScanning: false,
    isConnected: false,
    connectedDevice: null,
    deviceInfo: null,
    version: '',
    isActivated: false,
    transferProgress: 0,
    isTransferring: false,
    logs: [],
    discoveredDevices: [],
    loading: {
      connecting: false,
      querying: false,
      transferring: false,
    },
    error: null,
  });

  const addLog = useCallback((message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setState(prev => {
      const newLogs = [...prev.logs, `[${timestamp}] ${message}`];
      const trimmedLogs = newLogs.length > MAX_LOGS ? newLogs.slice(-MAX_LOGS) : newLogs;
      return { ...prev, logs: trimmedLogs };
    });
  }, []);

  const setError = useCallback(
    (error: string | null) => {
      setState(prev => ({ ...prev, error }));
      if (error) {
        addLog(`ERROR: ${error}`);
      }
    },
    [addLog]
  );

  const requestBluetoothPermissions = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ];
      const results = await PermissionsAndroid.requestMultiple(permissions);
      const allGranted = Object.values(results).every(result => result === PermissionsAndroid.RESULTS.GRANTED);
      if (!allGranted) {
        const denied = Object.entries(results)
          .filter(([_, result]) => result !== PermissionsAndroid.RESULTS.GRANTED)
          .map(([permission]) => permission.split('.').pop());
        setError(`Bluetooth permissions required: ${denied.join(', ')}`);
        return false;
      }
      return true;
    } catch (error) {
      setError(`Permission request failed: ${error}`);
      return false;
    }
  }, [setError, addLog]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      addLog('BLE not supported on web platform');
      return;
    }

    const onConnectionStateChange = ({ deviceId, state: connState }: { deviceId: string, state: ConnectionState }) => {
        const isConnected = connState === ConnectionState.CONNECTED;
        setState(prev => {
            const updatedDevices = prev.discoveredDevices.map(d => {
              if (d.id === deviceId) {
                const newDevice = Object.assign(Object.create(Object.getPrototypeOf(d)), d) as BleDevice;
                newDevice.connected = isConnected;
                return newDevice;
              }
              return d;
            });

            return {
                ...prev,
                isConnected,
                connectedDevice: connState === ConnectionState.DISCONNECTED ? null : prev.connectedDevice,
                discoveredDevices: updatedDevices,
            };
        });
        addLog(`Connection state ${deviceId}: ${connState}`);
    };

    const onScanError = (error: BleError) => {
        setError(`Scan error: ${error.message}`);
        setState(prev => ({ ...prev, isScanning: false }));
    };

    bleClient.addListener('connectionStateChange', onConnectionStateChange);
    bleClient.addListener('scanError', onScanError);

    const onDeviceInfo = (info: DeviceInfo) => {
        setState(prev => ({ ...prev, deviceInfo: info }));
        addLog(`Device info received: ${info.devname}`);
    };

    const onActivationStatus = (status: ActivationStatus) => {
        const activated = status.state === 1;
        setState(prev => ({ ...prev, isActivated: activated }));
        addLog(`Activation status: ${activated ? 'Activated' : 'Not activated'}`);
    };

    deviceInfoService.addListener('deviceInfo', onDeviceInfo);
    deviceInfoService.addListener('activationStatus', onActivationStatus);

    return () => {
        bleClient.removeListener('connectionStateChange', onConnectionStateChange);
        bleClient.removeListener('scanError', onScanError);
        deviceInfoService.removeListener('deviceInfo', onDeviceInfo);
        deviceInfoService.removeListener('activationStatus', onActivationStatus);
    };
  }, [addLog, setError]);

  const startScan = useCallback(async () => {
    if (Platform.OS === 'web') return;
    try {
        setError(null);
        addLog('Starting scan...');
        const hasPerms = await requestBluetoothPermissions();
        if (!hasPerms) return;

        setState(prev => ({ ...prev, isScanning: true, discoveredDevices: [] }));

        // Check for already connected devices
        try {
            const systemConnected = await bleClient.getConnectedDevices([BLE_UUIDS.SERVICE]);
            const relevantDevices = systemConnected.filter(d => d.name === '707-e-BADGE');
            
            if (relevantDevices.length > 0) {
                addLog(`Found ${relevantDevices.length} system-connected devices`);
                setState(prev => {
                    // Avoid duplicates if any
                    const newDevices = relevantDevices.filter(
                        nd => !prev.discoveredDevices.some(ed => ed.id === nd.id)
                    );
                    newDevices.forEach(d => { d.connected = false; }); // Treat as disconnected until explicit connect
                    return {
                        ...prev,
                        discoveredDevices: [...prev.discoveredDevices, ...newDevices]
                    };
                });
            }
        } catch (e) {
            console.warn("Failed to check connected devices", e);
        }

        await bleClient.startScan(null, {}, (result) => {
             setState(prev => {
                 const device = result.device as BleDevice;
                 // Filter 707-e-BADGE
                 if (device.name !== '707-e-BADGE') return prev;
                 if (prev.discoveredDevices.find(d => d.id === device.id)) return prev;
                 
                 device.connected = false;
                 
                 addLog(`Device found: ${device.name} (${device.id})`);
                 return { ...prev, discoveredDevices: [...prev.discoveredDevices, device] };
             });
        });
    } catch (e: any) {
        setError(`Start scan failed: ${e.message}`);
    }
  }, [requestBluetoothPermissions, addLog, setError]);

  const stopScan = useCallback(() => {
      bleClient.stopScan();
      setState(prev => ({ ...prev, isScanning: false }));
      addLog('Scan stopped');
  }, [addLog]);

  const connectToDevice = useCallback(async (device: BleDevice) => {
      try {
          stopScan();
          setState(prev => ({ ...prev, loading: { ...prev.loading, connecting: true } }));
          addLog(`Connecting to ${device.name}...`);
          
          const connectedDevice = await bleClient.connect(device.id) as BleDevice;
          connectedDevice.connected = true;
          await protocolService.initialize(device.id);
          
          setState(prev => ({ 
              ...prev, 
              connectedDevice, 
              loading: { ...prev.loading, connecting: false } 
          }));
          addLog('Connected and Protocol initialized');
      } catch (e: any) {
          setError(`Connection failed: ${e.message}`);
          setState(prev => ({ ...prev, loading: { ...prev.loading, connecting: false } }));
      }
  }, [stopScan, addLog, setError]);

  const disconnectDevice = useCallback(async () => {
      try {
          addLog('Disconnecting...');
          protocolService.disconnect();
          await bleClient.disconnect();
      } catch (e: any) {
          addLog(`Disconnect failed: ${e.message}`);
      }
  }, [addLog]);

  const requestDeviceInfo = useCallback(async () => {
      if (!state.connectedDevice) return;
      try {
          addLog('Requesting Device Info...');
          await deviceInfoService.queryDeviceInfo(state.connectedDevice.id);
      } catch (e: any) {
          setError(`Request failed: ${e.message}`);
      }
  }, [state.connectedDevice, addLog, setError]);
  
  const queryActivationStatus = useCallback(async () => {
      if (!state.connectedDevice) return;
      try {
          addLog('Querying Activation Status...');
          await deviceInfoService.queryActivationStatus(state.connectedDevice.id);
      } catch (e: any) {
          setError(`Query failed: ${e.message}`);
      }
  }, [state.connectedDevice, addLog, setError]);

  const transferSampleFile = useCallback(async () => {
      if (!state.connectedDevice) {
          setError('No device connected');
          return;
      }
      Alert.alert('Not Implemented', 'Sample file transfer needs a valid file path.');
  }, [state.connectedDevice, setError]);

  const clearLogs = useCallback(() => setState(prev => ({ ...prev, logs: [] })), []);

  return {
    ...state,
    startScan,
    stopScan,
    connectToDevice,
    disconnectDevice,
    requestDeviceInfo,
    queryActivationStatus,
    transferSampleFile,
    clearLogs,
    // Compatibility dummies
    queryVersion: () => {},
    updateActivationTime: () => {},
    sendIdentityCheck: () => {},
  };
};
