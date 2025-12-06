import * as ImagePicker from 'expo-image-picker'
import Toast from '../components/Toast'

// 定义图片项类型
export interface ImageItem {
  id: string
  uri: string
  isPreview: boolean
  isUploaded: boolean
}

// 定义参数类型
export interface PickAndUploadImagesParams {
  maxImages: number
  /** 其他 ImagePicker.launchImageLibraryAsync 可选参数 */
  [key: string]: any
}

/**
 * 封装的图片选择和上传函数
 * @param params 函数参数
 * @returns 单图时返回字符串，多图时返回字符串数组
 */
export const imgPicker = async (
  params: PickAndUploadImagesParams,
): Promise<string | string[] | undefined> => {
  const { maxImages = 1, ...reset } = params
  const isMultiple = maxImages > 1

  try {
    // 检查权限
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') {
      Toast?.show({
        title: '请开启相册权限',
      })
      return Promise.reject('请开启相册权限')
    }

    // 启动图片选择器
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: !isMultiple, // 多选时不允许编辑
      quality: 0.9,
      allowsMultipleSelection: isMultiple, // 根据maxImages决定是否启用多选
      selectionLimit: maxImages, // 限制选择数量
      ...reset,
    })

    if (result.canceled) {
      return Promise.reject('用户取消选择')
    }

    if (!result.assets || result.assets.length === 0) {
      return Promise.reject('未选择任何图片')
    }

    // 收集所有选择的图片URI
    const selectedUris: string[] = []

    for (const asset of result.assets) {
      const { uri } = asset ?? {}
      if (uri) {
        selectedUris.push(uri)
      }
    }

    if (selectedUris.length === 0) {
      return Promise.reject('未获取到有效图片URI')
    }

    // 根据选择数量返回相应类型
    if (selectedUris.length === 1 && !isMultiple) {
      return Promise.resolve(selectedUris[0])
    } else {
      return Promise.resolve(selectedUris)
    }
  } catch (error) {
    console.error('Image picker error:', error)
  } finally {
  }
}
