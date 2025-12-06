import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'
import ParallaxScrollView from '@/components/parallax-scroll-view'
import { ThemedView } from '@/components/themed-view'
import { Block, Text, Img, Toast } from '@/@share/components'
import { imgPicker } from '@/@share/apis'

export default function HomeScreen() {
  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={<Image source={require('@/assets/images/partial-react-logo.png')} style={styles.reactLogo} />}
    >
      <ThemedView style={styles.titleContainer}></ThemedView>

      <Block
        className="h-[200px] w-[200px] bg-red-500"
        onClick={() => {
          Toast?.showModal(
            <Block className="h-[150px] w-[250px] rounded-[20px] bg-[#16181B] p-[12px]">
              <Text className="mt-[12px] text-center text-[15px] font-bold text-white">删除该组 2张照片?</Text>
              <Text className="mt-[6px] text-center text-[13px] text-[#8A8A8A]">删除后不可恢复</Text>
              <Block className="flex flex-row justify-between gap-4">
                <Block className="h-12 flex-1 items-center justify-center rounded-lg bg-gray-700" onClick={() => Toast?.hideModal()}>
                  <Text className="font-medium text-white">暂不</Text>
                </Block>
                <Block
                  className="h-12 flex-1 items-center justify-center rounded-lg bg-red-500"
                  onClick={() => {
                    Toast?.hideModal()
                    // 这里可以添加确认删除的逻辑
                    Toast?.show({ title: '删除成功' })
                  }}
                >
                  <Text className="font-medium text-white">确认删除</Text>
                </Block>
              </Block>
            </Block>,
          )
        }}
      >
        <Block className="bg-primary-gradient h-10 w-20 rounded-[100px] backdrop-blur-[2px]" />
        <Text className="text-[24px] font-bold text-white">Red Block</Text>
      </Block>

      <Block className="h-[150px] w-[250px] rounded-[20px] bg-red-500 p-[12px]" onClick={() => {}}>
        <Text className="mt-[12px] text-center text-[15px] font-bold text-white">删除该组 2张照片?</Text>
        <Text className="mt-[6px] text-center text-[13px] text-[#8A8A8A]">删除后不可恢复</Text>
        {/* <Block className="flex flex-row justify-between gap-4">
          <Block className="h-12 flex-1 items-center justify-center rounded-lg bg-gray-700" onClick={() => Toast?.hideModal()}>
            <Text className="font-medium text-white">暂不</Text>
          </Block>
          <Block
            className="h-12 flex-1 items-center justify-center rounded-lg bg-red-500"
            onClick={() => {
              Toast?.hideModal()
              // 这里可以添加确认删除的逻辑
              Toast?.show({ title: '删除成功' })
            }}
          >
            <Text className="font-medium text-white">确认删除</Text>
          </Block>
        </Block> */}
      </Block>

      <View className="flex-1 items-center justify-center">
        {/* <Text className="text-[24px] font-bold text-blue-500">Welcome to Nativewind!434</Text> */}

        <Block
          className="h-[200px] w-[200px] bg-red-500"
          onClick={() => {
            Toast?.showModal(
              <Block className="h-[150px] w-[250px] rounded-[20px] bg-[#16181B] p-[12px]">
                <Text className="mt-[12px] text-center text-[15px] font-bold text-white">删除该组 2张照片?</Text>
                <Text className="mt-[6px] text-center text-[13px] text-[#8A8A8A]">删除后不可恢复</Text>
                <Block className="flex flex-row justify-between gap-4">
                  <Block className="h-12 flex-1 items-center justify-center rounded-lg bg-gray-700" onClick={() => Toast?.hideModal()}>
                    <Text className="font-medium text-white">暂不</Text>
                  </Block>
                  <Block
                    className="h-12 flex-1 items-center justify-center rounded-lg bg-red-500"
                    onClick={() => {
                      Toast?.hideModal()
                      // 这里可以添加确认删除的逻辑
                      Toast?.show({ title: '删除成功' })
                    }}
                  >
                    <Text className="font-medium text-white">确认删除</Text>
                  </Block>
                </Block>
              </Block>,
            )
          }}
        >
          <Block className="bg-primary-gradient h-10 w-20 rounded-[100px] backdrop-blur-[2px]" />
          <Text className="text-[24px] font-bold text-white">Red Block</Text>
        </Block>
      </View>
    </ParallaxScrollView>
  )
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
})
