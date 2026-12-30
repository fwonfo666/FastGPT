import type z from 'zod';
import { FeatureConfigSchema } from './schemas/feature';

/**
 * 解析部署版本对应的生效功能开关，不修改数据库中的商业版配置。
 * 社区版使用固定默认值，始终隐藏门户版权配置，仅保留核心页的多模态设置；三方发布只提供个人微信。
 * 知识库训练思考档位（dataset）属于社区版也可配的字段，需透传已保存值。
 */
export const resolveFeatureConfigForEdition = ({
  config,
  commercialService
}: {
  config: z.infer<typeof FeatureConfigSchema>;
  commercialService: boolean;
}): z.infer<typeof FeatureConfigSchema> => {
  if (commercialService) return config;

  return {
    ...FeatureConfigSchema.parse({}),
    // 社区版保留已保存的 dataset 训练思考档位配置
    dataset: config.dataset,
    hideChatCopyrightSetting: true,
    multipleDataToBase64: config.multipleDataToBase64,
    showPublishFeishu: false,
    showPublishDingtalk: false,
    showPublishWecom: false,
    showPublishOffiaccount: false
  };
};
