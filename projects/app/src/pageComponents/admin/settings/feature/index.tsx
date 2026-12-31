import { useSafeTranslation } from '@fastgpt/web/hooks/useSafeTranslation';
import React, { useEffect } from 'react';
import { SimpleGrid } from '@chakra-ui/react';
import { useForm, Controller } from 'react-hook-form';
import MySelect from '@fastgpt/web/components/common/MySelect';
import { REASONING_EFFORT_LEVELS } from '@fastgpt/global/core/ai/constants';
import { useDomainConfig } from '@/web/common/system/useDomainConfig';
import { useAdminPermission } from '@/pageComponents/admin/useAdminPermission';
import AdminSettingPage from '@/pageComponents/admin/settings/AdminSettingPage';
import AdminSettingSection from '@/pageComponents/admin/settings/AdminSettingSection';
import AdminSwitchRow from '@/pageComponents/admin/settings/AdminSwitchRow';
import AdminFormItem from '@/pageComponents/admin/settings/AdminFormItem';
import type { SettingTOCItem } from '@/pageComponents/admin/settings/AdminSettingTOC';
import type { SystemInstanceConfigDomainMap } from '@fastgpt/global/common/system/config/schema';

type FeatureConfigForm = SystemInstanceConfigDomainMap['feature'];

/** 补齐知识库训练思考档位缺省值，避免未保存时输入为空。 */
const withDatasetDefaults = (config: FeatureConfigForm): FeatureConfigForm => ({
  ...config,
  dataset: {
    indexEnhanceLowestReasoning: config.dataset?.indexEnhanceLowestReasoning ?? false,
    imageReasoningEffort: config.dataset?.imageReasoningEffort ?? 'default'
  }
});

const FeatureSettingComponent = () => {
  const { t } = useSafeTranslation();
  const { isFieldVisible, filterConfigData } = useAdminPermission();

  // 逐字段显隐：社区版仅暴露知识库训练思考档位（edition=all），其余为 Pro-only。
  const showHideChatCopyrightSetting = isFieldVisible('feature.hideChatCopyrightSetting');
  const showComplianceCopywriting = isFieldVisible('feature.showComplianceCopywriting');
  const showEnableTeamPluginUpload = isFieldVisible('feature.enableTeamPluginUpload');
  const showEnableTeamModel = isFieldVisible('feature.enableTeamModel');
  const showDatasetReasoning = isFieldVisible('feature.dataset.indexEnhanceLowestReasoning');
  const showImageReasoningEffort = isFieldVisible('feature.dataset.imageReasoningEffort');
  const showDatasetFeishu = isFieldVisible('feature.showDatasetFeishu');
  const showDatasetYuque = isFieldVisible('feature.showDatasetYuque');
  const showDatasetDingtalk = isFieldVisible('feature.showDatasetDingtalk');
  const showPublishFeishu = isFieldVisible('feature.showPublishFeishu');
  const showPublishDingtalk = isFieldVisible('feature.showPublishDingtalk');
  const showPublishWecom = isFieldVisible('feature.showPublishWecom');
  const showPublishOffiaccount = isFieldVisible('feature.showPublishOffiaccount');
  const showPublishWechat = isFieldVisible('feature.showPublishWechat');

  const { effectiveConfig, isLoading, isUpdating, patchConfig } = useDomainConfig('feature');

  // 只为仍启用的旧实例保留 OpenAI 账号关闭入口。
  const showOpenaiAccount =
    effectiveConfig.showOpenaiAccount === true && isFieldVisible('feature.showOpenaiAccount');

  const form = useForm<FeatureConfigForm>({
    defaultValues: withDatasetDefaults(effectiveConfig)
  });
  const { control, handleSubmit, reset } = form;

  useEffect(() => {
    if (effectiveConfig && Object.keys(effectiveConfig).length > 0) {
      reset(withDatasetDefaults(effectiveConfig));
    }
  }, [effectiveConfig, reset]);

  const onSave = handleSubmit(async (formData) => {
    await patchConfig(filterConfigData('feature', formData) as Record<string, unknown>);
  });

  // 分节可见性：任一字段可见即视为可见，全部隐藏时分节与 TOC 一并移除。
  const visibleSections = {
    chatAndDisplay: showHideChatCopyrightSetting || showComplianceCopywriting,
    systemFunction:
      showEnableTeamPluginUpload ||
      showOpenaiAccount ||
      showEnableTeamModel ||
      showDatasetReasoning ||
      showImageReasoningEffort,
    thirdPartyDatasets: showDatasetFeishu || showDatasetYuque || showDatasetDingtalk,
    thirdPartyPublishChannels:
      showPublishFeishu ||
      showPublishDingtalk ||
      showPublishWecom ||
      showPublishOffiaccount ||
      showPublishWechat
  };

  const tocItems: SettingTOCItem[] = [];
  if (visibleSections.chatAndDisplay) {
    tocItems.push({ id: 'chatAndDisplay', label: t('admin:chat_display') });
  }
  if (visibleSections.systemFunction) {
    tocItems.push({ id: 'systemFunction', label: t('admin:system_features') });
  }
  if (visibleSections.thirdPartyDatasets) {
    tocItems.push({ id: 'thirdPartyDatasets', label: t('admin:third_party_datasets') });
  }
  if (visibleSections.thirdPartyPublishChannels) {
    tocItems.push({
      id: 'thirdPartyPublishChannels',
      label: t('admin:third_party_publish_channels')
    });
  }

  return (
    <AdminSettingPage
      form={form}
      headerTitle={t('admin:page_title_feature')}
      tocItems={tocItems}
      isLoading={isLoading}
      isSaving={isUpdating}
      onSave={onSave}
    >
      {/* 1. 会话展示 */}
      {visibleSections.chatAndDisplay && (
        <AdminSettingSection id="chatAndDisplay" title={t('admin:chat_display')}>
          <SimpleGrid columns={[1, 2]} spacingX={16} spacingY={4}>
            {showHideChatCopyrightSetting && (
              <Controller
                name="hideChatCopyrightSetting"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:hide_chat_copyright_setting')}
                    tooltip={t('admin:when_enabled_share_pages_and_embedded_chat_windows_can_turn')}
                    isChecked={!field.value}
                    onChange={(checked) => field.onChange(!checked)}
                  />
                )}
              />
            )}

            {showComplianceCopywriting && (
              <Controller
                name="showComplianceCopywriting"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:show_compliance_copywriting')}
                    tooltip={t('admin:show_filing_and_compliance_copy_at_the_bottom_of_the_page')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
          </SimpleGrid>
        </AdminSettingSection>
      )}

      {/* 2. 系统功能 */}
      {visibleSections.systemFunction && (
        <AdminSettingSection
          id="systemFunction"
          title={t('admin:system_features')}
          showDivider={visibleSections.chatAndDisplay}
        >
          <SimpleGrid columns={[1, 2]} spacingX={16} spacingY={4}>
            {showEnableTeamPluginUpload && (
              <Controller
                name="enableTeamPluginUpload"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:allow_team_plugin_uploads')}
                    tooltip={t('admin:allow_regular_team_members_to_upload_custom_plugin_packages')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
            {/* 只为仍启用的旧实例保留关闭入口；提交成功并回读 false 后隐藏。 */}
            {showOpenaiAccount && (
              <Controller
                name="showOpenaiAccount"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:show_openai_account')}
                    tooltip={t('admin:show_openai_account_tip')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
            {showEnableTeamModel && (
              <Controller
                name="enableTeamModel"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:enable_team_model')}
                    tooltip={t('admin:enable_team_model_tip')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
          </SimpleGrid>
          {/* 知识库训练思考档位：两项同一行平铺，与上面的配置开关按两列对齐。 */}
          {(showDatasetReasoning || showImageReasoningEffort) && (
            <SimpleGrid columns={[1, 2]} spacingX={16} spacingY={4} mt={4}>
              {showDatasetReasoning && (
                <Controller
                  name="dataset.indexEnhanceLowestReasoning"
                  control={control}
                  render={({ field }) => (
                    <AdminSwitchRow
                      name={field.name}
                      label={t('admin:index_enhance_lowest_reasoning')}
                      tooltip={t('admin:index_enhance_lowest_reasoning_tooltip')}
                      isChecked={field.value ?? false}
                      onChange={field.onChange}
                    />
                  )}
                />
              )}
              {showImageReasoningEffort && (
                <AdminFormItem
                  label={t('admin:image_reasoning_effort')}
                  tooltip={t('admin:image_reasoning_effort_tooltip')}
                  isRequired
                  inline
                  mt={0}
                  mb={0}
                >
                  <Controller
                    name="dataset.imageReasoningEffort"
                    control={control}
                    render={({ field }) => (
                      <MySelect
                        isInvalid={Boolean(form.getFieldState(field.name, form.formState).error)}
                        width={'160px'}
                        px={2}
                        whiteSpace={'nowrap'}
                        list={[
                          { label: t('admin:image_reasoning_effort_default'), value: 'default' },
                          ...REASONING_EFFORT_LEVELS.map((level) => ({
                            label: t(`common:reasoning_effort.${level}`),
                            value: level
                          }))
                        ]}
                        value={field.value ?? 'default'}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </AdminFormItem>
              )}
            </SimpleGrid>
          )}
        </AdminSettingSection>
      )}

      {/* 3. 三方知识库 */}
      {visibleSections.thirdPartyDatasets && (
        <AdminSettingSection
          id="thirdPartyDatasets"
          title={t('admin:third_party_datasets')}
          showDivider={visibleSections.chatAndDisplay || visibleSections.systemFunction}
        >
          <SimpleGrid columns={[1, 2]} spacingX={16} spacingY={4}>
            {showDatasetFeishu && (
              <Controller
                name="showDatasetFeishu"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:enable_feishu_data_source')}
                    tooltip={t('admin:show_the_feishu_data_source_entry_on_the_dataset_creation_pa')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
            {showDatasetYuque && (
              <Controller
                name="showDatasetYuque"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:enable_yuque_data_source')}
                    tooltip={t('admin:show_the_yuque_data_source_entry_on_the_dataset_creation_pag')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
            {showDatasetDingtalk && (
              <Controller
                name="showDatasetDingtalk"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:enable_dingtalk_data_source')}
                    tooltip={t('admin:show_the_dingtalk_data_source_entry_on_the_dataset_creation')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
          </SimpleGrid>
        </AdminSettingSection>
      )}

      {/* 4. 三方发布渠道 */}
      {visibleSections.thirdPartyPublishChannels && (
        <AdminSettingSection
          id="thirdPartyPublishChannels"
          title={t('admin:third_party_publish_channels')}
          showDivider={
            visibleSections.chatAndDisplay ||
            visibleSections.systemFunction ||
            visibleSections.thirdPartyDatasets
          }
        >
          <SimpleGrid columns={[1, 2]} spacingX={16} spacingY={4}>
            {showPublishFeishu && (
              <Controller
                name="showPublishFeishu"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:publish_channel_feishu')}
                    tooltip={t('admin:show_the_feishu_bot_publish_channel_on_the_app_publish_page')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
            {showPublishDingtalk && (
              <Controller
                name="showPublishDingtalk"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:publish_channel_dingtalk')}
                    tooltip={t('admin:show_the_dingtalk_bot_publish_channel_on_the_app_publish_pag')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
            {showPublishWecom && (
              <Controller
                name="showPublishWecom"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:publish_channel_wecom')}
                    tooltip={t('admin:show_the_wecom_publish_channel_on_the_app_publish_page')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
            {showPublishOffiaccount && (
              <Controller
                name="showPublishOffiaccount"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:publish_channel_official_account')}
                    tooltip={t('admin:show_the_wechat_official_account_publish_channel_on_the_app')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
            {showPublishWechat && (
              <Controller
                name="showPublishWechat"
                control={control}
                render={({ field }) => (
                  <AdminSwitchRow
                    name={field.name}
                    label={t('admin:publish_channel_personal_wechat')}
                    tooltip={t('admin:show_the_personal_wechat_publish_channel_on_the_app')}
                    isChecked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
          </SimpleGrid>
        </AdminSettingSection>
      )}
    </AdminSettingPage>
  );
};

export default React.memo(FeatureSettingComponent);
