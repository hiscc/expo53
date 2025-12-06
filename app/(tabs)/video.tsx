import React from 'react';
import { StyleSheet, ScrollView, View, Button, FlatList, Switch } from 'react-native';

import { Collapsible } from '@/components/ui/collapsible';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Fonts } from '@/constants/theme';
import { PROTOCOL_UUIDS } from '../../ble/index';
import { useBleExplorer } from '@/hooks/useBleExplorer';
import { useBlePeripheral } from '@/hooks/useBlePeripheral';

export default function TabTwoScreen() {
  const [deviceMode, setDeviceMode] = React.useState<'central' | 'peripheral'>('central');

  const {
    isScanning,
    isConnected,
    connectedDevice,
    deviceInfo,
    version,
    isActivated,
    transferProgress,
    isTransferring,
    discoveredDevices,
    loading,
    error,
    startScan,
    stopScan,
    connectToDevice,
    disconnectDevice,
    queryActivationStatus,
    queryVersion,
    requestDeviceInfo,
    updateActivationTime,
    sendIdentityCheck,
    transferSampleFile,
    clearLogs,
  } = useBleExplorer();

  const {
    isAdvertising,
    isSimulated,
    connectedCentralCount,
    logs: peripheralLogs,
    deviceInfo: peripheralDeviceInfo,
    loading: peripheralLoading,
    error: peripheralError,
    startAdvertising,
    stopAdvertising,
    getCharacteristicReadValue,
    updateDeviceInfo,
    resetDeviceInfo,
    clearLogs: clearPeripheralLogs,
  } = useBlePeripheral();

  const renderDeviceItem = ({ item }: { item: any }) => (
    <ThemedView style={[styles.deviceItem, item.isConnected && styles.connectedDevice]}>
      <View style={styles.deviceInfo}>
        <ThemedText style={item.isConnected && styles.connectedDeviceText}>
          {item.name || 'Unknown Device'}
        </ThemedText>
        <ThemedText style={styles.deviceId}>{item.id}</ThemedText>
        {item.isConnected && (
          <ThemedText style={styles.connectionStatus}>Connected</ThemedText>
        )}
      </View>
      <Button
        title={loading.connecting ? 'Connecting...' : (item.isConnected ? 'Connected' : 'Connect')}
        onPress={() => connectToDevice(item)}
        disabled={isConnected || loading.connecting || item.isConnected}
      />
    </ThemedView>
  );

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
      headerImage={<IconSymbol size={310} color="#808080" name="chevron.left.forwardslash.chevron.right" style={styles.headerImage} />}
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText
          type="title"
          style={{
            fontFamily: Fonts.rounded,
          }}
        >
          BLE Explorer
        </ThemedText>
      </ThemedView>

      {/* Device Mode Selection */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Device Mode</ThemedText>
        <View style={styles.modeSwitchContainer}>
          <ThemedText style={styles.modeLabel}>Central</ThemedText>
          <Switch
            value={deviceMode === 'peripheral'}
            onValueChange={value => {
              if (value) {
                // Switching to peripheral mode - stop central operations
                if (isScanning) stopScan();
                if (isConnected) disconnectDevice();
              } else {
                // Switching to central mode - stop peripheral operations
                if (isAdvertising) stopAdvertising();
              }
              setDeviceMode(value ? 'peripheral' : 'central');
            }}
            disabled={isScanning || isConnected || isAdvertising}
          />
          <ThemedText style={styles.modeLabel}>Peripheral</ThemedText>
        </View>
        <ThemedText style={styles.modeDescription}>
          {deviceMode === 'central'
            ? 'Central mode: Scan for and connect to BLE peripherals'
            : `Peripheral mode: Act as BLE receiver${isSimulated ? ' (Simulated)' : ''}`}
        </ThemedText>
      </ThemedView>

      {deviceMode === 'central' ? (
        <>
          {/* Connection Status */}
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Connection Status</ThemedText>
            <ThemedText>Scanning: {isScanning ? 'Yes' : 'No'}</ThemedText>
            <ThemedText>Connected: {isConnected ? 'Yes' : 'No'}</ThemedText>
            <ThemedText>Device: {connectedDevice?.name || 'None'}</ThemedText>
            {error && <ThemedText style={styles.errorText}>Error: {error}</ThemedText>}
          </ThemedView>
          {/* Discovered Devices */}
          <Collapsible title="Discovered Devices">
            {discoveredDevices.length === 0 ? (
              <ThemedText>No devices discovered yet. Start scanning to find devices.</ThemedText>
            ) : (
              <FlatList
                data={discoveredDevices}
                renderItem={renderDeviceItem}
                keyExtractor={item => item.id}
                style={styles.deviceList}
                scrollEnabled={false}
              />
            )}
          </Collapsible>
          {/* Device Info */}
          <Collapsible title="Device Information">
            <ThemedText>Activated: {isActivated ? 'Yes' : 'No'}</ThemedText>
            <ThemedText>Version: {version || 'Unknown'}</ThemedText>
            {deviceInfo && (
              <>
                <ThemedText>Name: {deviceInfo.devname}</ThemedText>
                <ThemedText>Total Space: {deviceInfo.allspace} KB</ThemedText>
                <ThemedText>Free Space: {deviceInfo.freespace} KB</ThemedText>
                <ThemedText>Brand: {deviceInfo.brand}</ThemedText>
              </>
            )}
          </Collapsible>
          {/* Transfer Status */}
          <Collapsible title="File Transfer">
            <ThemedText>Transferring: {isTransferring ? 'Yes' : 'No'}</ThemedText>
            <ThemedText>Progress: {transferProgress}%</ThemedText>
          </Collapsible>
          {/* Control Buttons */}
          <Collapsible title="Controls">
            <View style={styles.buttonRow}>
              <Button title={isScanning ? 'Stop Scan' : 'Start Scan'} onPress={isScanning ? stopScan : startScan} />
              <Button
                title={isConnected ? 'Disconnect' : 'Connect'}
                onPress={isConnected ? disconnectDevice : connectToDevice}
                disabled={!isConnected && !isScanning}
              />
            </View>

            <View style={styles.buttonRow}>
              <Button
                title={loading.querying ? 'Querying...' : 'Query Activation'}
                onPress={queryActivationStatus}
                disabled={!isConnected || loading.querying}
              />
              <Button title={loading.querying ? 'Querying...' : 'Query Version'} onPress={queryVersion} disabled={!isConnected || loading.querying} />
            </View>

            <View style={styles.buttonRow}>
              <Button
                title={loading.querying ? 'Querying...' : 'Device Info'}
                onPress={requestDeviceInfo}
                disabled={!isConnected || loading.querying}
              />
              <Button title="Update Time" onPress={updateActivationTime} disabled={!isConnected} />
            </View>

            <View style={styles.buttonRow}>
              <Button title="Identity Check (Valid)" onPress={() => sendIdentityCheck(true)} disabled={!isConnected} />
              <Button title="Identity Check (Invalid)" onPress={() => sendIdentityCheck(false)} disabled={!isConnected} />
            </View>

            <View style={styles.buttonRow}>
              <Button
                title={loading.transferring ? 'Transferring...' : 'Transfer File'}
                onPress={transferSampleFile}
                disabled={!isConnected || loading.transferring}
              />
              <Button title="Clear Logs" onPress={clearLogs} />
            </View>
          </Collapsible>
        </>
      ) : (
        <>
          {/* Peripheral Status */}
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Peripheral Status</ThemedText>
            <ThemedText>Advertising: {isAdvertising ? 'Yes' : 'No'}</ThemedText>
            <ThemedText>Connected Centrals: {connectedCentralCount}</ThemedText>
            <ThemedText>Mode: {isSimulated ? 'Simulated' : 'Real BLE'}</ThemedText>
            {peripheralError && <ThemedText style={styles.errorText}>Error: {peripheralError}</ThemedText>}
          </ThemedView>

          {/* Device Information */}
          <Collapsible title="Device Information">
            <ThemedText>Activated: {peripheralDeviceInfo.activated ? 'Yes' : 'No'}</ThemedText>
            <ThemedText>Version: {peripheralDeviceInfo.version || 'Unknown'}</ThemedText>
            <ThemedText>Name: {peripheralDeviceInfo.devname || 'Unknown Device'}</ThemedText>
            <ThemedText>Total Space: {peripheralDeviceInfo.allspace || 0} KB</ThemedText>
            <ThemedText>Free Space: {peripheralDeviceInfo.freespace || 0} KB</ThemedText>
            <ThemedText>Brand: {peripheralDeviceInfo.brand || 'Unknown'}</ThemedText>
          </Collapsible>

          {/* Peripheral Controls */}
          <Collapsible title="Peripheral Controls">
            <View style={styles.buttonRow}>
              <Button
                title={peripheralLoading.advertising ? 'Starting...' : 'Start Advertising'}
                onPress={startAdvertising}
                disabled={isAdvertising || peripheralLoading.advertising}
              />
              <Button title="Stop Advertising" onPress={stopAdvertising} disabled={!isAdvertising} />
            </View>

            <View style={styles.buttonRow}>
              <Button
                title="Test Read Response"
                onPress={() => getCharacteristicReadValue(PROTOCOL_UUIDS.READ_CHARACTERISTIC)}
                disabled={!isAdvertising}
              />
              <Button title="Reset Device Info" onPress={resetDeviceInfo} />
            </View>

            <View style={styles.buttonRow}>
              <Button title="Toggle Activation" onPress={() => updateDeviceInfo({ activated: !(peripheralDeviceInfo.activated ?? false) })} />
              <Button title="Update Free Space" onPress={() => updateDeviceInfo({ freespace: Math.floor(Math.random() * 1024) })} />
            </View>
          </Collapsible>

          {/* Peripheral Logs */}
          <Collapsible title="Peripheral Logs">
            <View style={styles.logHeader}>
              <ThemedText type="subtitle">Logs</ThemedText>
              <Button title="Clear" onPress={clearPeripheralLogs} />
            </View>
            <ScrollView style={styles.logContainer} nestedScrollEnabled={true}>
              {peripheralLogs.map((log, index) => (
                <ThemedText key={index} style={styles.logText}>
                  {log}
                </ThemedText>
              ))}
            </ScrollView>
          </Collapsible>
        </>
      )}

      {/* Protocol Info - Available in both modes */}
      <Collapsible title="Protocol Information">
        <ThemedText>Version: 2.1.1</ThemedText>
        <ThemedText>Service UUID: {PROTOCOL_UUIDS.SERVICE}</ThemedText>
        <ThemedText>Write UUID: {PROTOCOL_UUIDS.WRITE_CHARACTERISTIC}</ThemedText>
        <ThemedText>Read UUID: {PROTOCOL_UUIDS.READ_CHARACTERISTIC}</ThemedText>
      </Collapsible>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  section: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    elevation: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logContainer: {
    height: 200,
    backgroundColor: '#f8f8f8',
    padding: 8,
    borderRadius: 4,
  },
  logText: {
    fontSize: 12,
    marginBottom: 2,
  },
  deviceList: {
    maxHeight: 200,
  },
  deviceItem: {
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: '#f8f8f8',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deviceInfo: {
    flex: 1,
    marginRight: 12,
  },
  deviceId: {
    fontSize: 12,
    opacity: 0.7,
  },
  connectionStatus: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginTop: 4,
  },
  connectedDevice: {
    backgroundColor: '#E8F5E8',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  connectedDeviceText: {
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  errorText: {
    color: '#ff4444',
    marginTop: 8,
    fontWeight: 'bold',
  },
  modeSwitchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  modeLabel: {
    fontSize: 16,
    marginHorizontal: 8,
  },
  modeDescription: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 8,
  },
});
