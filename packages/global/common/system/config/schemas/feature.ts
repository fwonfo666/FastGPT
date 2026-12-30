import z from 'zod';
import { REASONING_EFFORT_LEVELS } from '../../../../core/ai/constants';
import { strictEnum } from '../../../zod/enum';

export const DATASET_IMAGE_REASONING_EFFORT_LIST = [
  'default',
  ...REASONING_EFFORT_LEVELS
] as const;
const DatasetImageReasoningEffortSchema = strictEnum(DATASET_IMAGE_REASONING_EFFORT_LIST, {
  reason: '图片解析与图片索引思考档位配置，拒绝写入未知档位'
});

/**
 * 知识库训练思考档位配置。
 * 默认全部版本可配（edition=all），社区版也需保留已保存值，故在 feature 域内承载。
 */
export const FeatureDatasetConfigSchema = z.object({
  // 是否使用最低思考档：开启后忽略模型自身思考配置，直接传最低思考档；关闭（默认）不传 reasoning_effort
  indexEnhanceLowestReasoning: z.boolean().default(false).meta({
    description:
      '自动索引增强与文档目录生成是否使用模型支持的最低思考档：开启后忽略模型自身思考配置，直接传最低思考档（支持 none 时不思考）；关闭（默认）不传 reasoning_effort，是否思考由模型自身配置决定'
  }),
  // 图片思考档位：仅管图片解析、图片索引；default 不传，其余档位由请求层按模型支持列表裁剪
  imageReasoningEffort: DatasetImageReasoningEffortSchema.default('default').meta({
    description:
      '图片解析与图片索引的思考档位：default 不传 reasoning_effort（是否思考由模型自身配置决定）；其余档位作为 reasoning_effort 传递，模型不支持时由请求层裁剪'
  })
});

/**
 * Feature 域配置 Schema。
 * 使用默认 `z.object` 自动剥离历史或滚动升级新增的未知字段（如已下架的 `agentEngine`）；
 * 管理端写入边界由 `makeDomainOverrideSchema(FeatureConfigSchema)` 派生严格校验。
 */
export const FeatureConfigSchema = z.object({
  hideChatCopyrightSetting: z.boolean().default(false),
  multipleDataToBase64: z.boolean().default(false),
  enableTeamPluginUpload: z.boolean().default(false),
  showOpenaiAccount: z.boolean().default(false).meta({
    deprecated: true,
    description: '已弃用；保留既有启用状态，仅允许关闭，关闭后不可重新开启'
  }),
  enableTeamModel: z.boolean().default(false),
  // 业务入口可见性开关（决定各接入渠道在前端是否可见）
  showDatasetFeishu: z.boolean().default(true),
  showDatasetYuque: z.boolean().default(true),
  showDatasetDingtalk: z.boolean().default(true),
  showPublishFeishu: z.boolean().default(true),
  showPublishDingtalk: z.boolean().default(true),
  showPublishWecom: z.boolean().default(false),
  showPublishOffiaccount: z.boolean().default(true),
  showPublishWechat: z.boolean().default(true),
  showComplianceCopywriting: z.boolean().default(false),
  // 知识库训练思考档位配置（edition=all），缺省补默认值
  dataset: FeatureDatasetConfigSchema.prefault({})
});
