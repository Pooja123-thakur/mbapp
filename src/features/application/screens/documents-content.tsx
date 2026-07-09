import { type Dispatch, type SetStateAction, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/ui/toast';
import {
  CapturedDocumentCard,
  DocumentsSectionHeader,
  PreparedChoiceDocumentCard,
  ReadyDocumentCard,
  TravelDocumentCard,
  UploadDocumentCard,
} from '@/features/application/components/document-card';
import { DocumentsTabBar } from '@/features/application/components/documents-tab-bar';
import { PreparedSubTabBar } from '@/features/application/components/prepared-sub-tab-bar';
import {
  COMPLETED_DOCUMENTS,
  DOCUMENTS_TAB_OPTIONS,
  type DocumentsTabId,
  FOR_YOU_DOCUMENTS,
  FOR_YOU_SECTION_LABELS,
  type ForYouSectionId,
  PREPARED_DOCUMENTS,
  PREPARED_SUB_TAB_OPTIONS,
  type PreparedDocumentItem,
  type PreparedSubTabId,
  TRAVEL_PREPARED_DOCUMENTS,
} from '@/features/application/constants/documents-step-data';
import { pickDocumentFromGallery } from '@/features/application/utils/pickDocumentFromGallery';

const FOR_YOU_SECTION_ORDER: ForYouSectionId[] = [
  'required',
  'captured',
  'optional',
];

type PrepareChoice = 'prepare' | 'upload';

function renderPreparedDocument(
  item: PreparedDocumentItem,
  preparedChoices: Record<string, PrepareChoice>,
  setPreparedChoices: Dispatch<SetStateAction<Record<string, PrepareChoice>>>,
  handlers: {
    handleUpload: (title: string) => void;
    handleView: (title: string) => void;
    handleDownload: (title: string) => void;
  },
) {
  if (item.variant === 'ready') {
    return (
      <ReadyDocumentCard
        key={item.id}
        description={item.description}
        icon={item.icon}
        iconBg={item.iconBg}
        iconColor={item.iconColor}
        title={item.title}
        onDownload={() => handlers.handleDownload(item.title)}
        onView={() => handlers.handleView(item.title)}
      />
    );
  }

  return (
    <PreparedChoiceDocumentCard
      key={item.id}
      choice={preparedChoices[item.id] ?? 'prepare'}
      description={item.description}
      estimatedTime={item.estimatedTime}
      generatingMessage={item.generatingMessage}
      icon={item.icon}
      iconBg={item.iconBg}
      iconColor={item.iconColor}
      infoMessage={item.infoMessage}
      status={item.status}
      title={item.title}
      onChangeChoice={(choice) =>
        setPreparedChoices((current) => ({
          ...current,
          [item.id]: choice,
        }))
      }
      onUpload={() => handlers.handleUpload(item.title)}
    />
  );
}

export function DocumentsContent({
  showHeading = true,
}: {
  showHeading?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<DocumentsTabId>('for-you');
  const [preparedSubTab, setPreparedSubTab] =
    useState<PreparedSubTabId>('visa-assistance');
  const [preparedChoices, setPreparedChoices] = useState<
    Record<string, PrepareChoice>
  >(() =>
    Object.fromEntries(
      PREPARED_DOCUMENTS.filter(
        (item) => item.variant === 'prepared-choice',
      ).map((item) => [item.id, item.defaultChoice ?? 'prepare']),
    ),
  );

  const forYouSections = useMemo(
    () =>
      FOR_YOU_SECTION_ORDER.map((sectionId) => ({
        id: sectionId,
        label: FOR_YOU_SECTION_LABELS[sectionId].title,
        count: FOR_YOU_SECTION_LABELS[sectionId].getCount(FOR_YOU_DOCUMENTS),
        items: FOR_YOU_DOCUMENTS.filter((item) => item.section === sectionId),
      })),
    [],
  );

  const visaAssistanceDocuments = useMemo(
    () => PREPARED_DOCUMENTS.filter((item) => item.group === 'visa-assistance'),
    [],
  );

  const handleUpload = async (title: string) => {
    await pickDocumentFromGallery(title);
  };

  const handleView = (title: string) => {
    toast.info(`Viewing "${title}".`);
  };

  const handleDownload = (title: string) => {
    toast.success(`Downloading "${title}".`);
  };

  const preparedHandlers = {
    handleUpload,
    handleView,
    handleDownload,
  };

  return (
    <View style={styles.wrap}>
      {showHeading ? (
        <>
          <Text style={styles.pageTitle}>Documents</Text>
          <Text style={styles.pageSubtitle}>
            Upload all required supporting documents for your applications.
          </Text>
        </>
      ) : null}

      <DocumentsTabBar
        activeTab={activeTab}
        tabs={DOCUMENTS_TAB_OPTIONS}
        onChange={setActiveTab}
      />

      {activeTab === 'for-you' ? (
        <View style={styles.tabContent}>
          {forYouSections.map((section) => (
            <View key={section.id} style={styles.section}>
              <DocumentsSectionHeader
                count={section.count}
                title={section.label}
              />
              {section.items.map((item) =>
                item.variant === 'captured' ? (
                  <CapturedDocumentCard
                    key={item.id}
                    details={item.capturedDetails}
                    icon={item.icon}
                    iconBg={item.iconBg}
                    iconColor={item.iconColor}
                    title={item.title}
                  />
                ) : (
                  <UploadDocumentCard
                    key={item.id}
                    acceptedHint={item.acceptedHint}
                    acceptedMoreDocuments={item.acceptedMoreDocuments}
                    acceptedMoreLabel={item.acceptedMoreLabel}
                    description={item.description}
                    icon={item.icon}
                    iconBg={item.iconBg}
                    iconColor={item.iconColor}
                    status={item.status}
                    title={item.title}
                    onUpload={() => handleUpload(item.title)}
                  />
                ),
              )}
            </View>
          ))}
        </View>
      ) : null}

      {activeTab === 'prepared' ? (
        <View style={styles.tabContent}>
          <PreparedSubTabBar
            activeTab={preparedSubTab}
            tabs={PREPARED_SUB_TAB_OPTIONS}
            onChange={setPreparedSubTab}
          />

          {preparedSubTab === 'visa-assistance' ? (
            <View style={styles.preparedSubContent}>
              {visaAssistanceDocuments.map((item) =>
                renderPreparedDocument(
                  item,
                  preparedChoices,
                  setPreparedChoices,
                  preparedHandlers,
                ),
              )}
            </View>
          ) : null}

          {preparedSubTab === 'travel-documents' ? (
            <View style={styles.preparedSubContent}>
              {TRAVEL_PREPARED_DOCUMENTS.map((item) => (
                <TravelDocumentCard
                  key={item.id}
                  description={item.description}
                  details={item.details}
                  icon={item.icon}
                  iconBg={item.iconBg}
                  iconColor={item.iconColor}
                  title={item.title}
                  onDownload={() => handleDownload(item.title)}
                  onView={() => handleView(item.title)}
                />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {activeTab === 'completed' ? (
        <View style={styles.tabContent}>
          <Text style={styles.completedHeading}>
            All approved and verified documents.
          </Text>
          {COMPLETED_DOCUMENTS.map((item) => (
            <ReadyDocumentCard
              key={item.id}
              description={item.description}
              icon={item.icon}
              iconBg={item.iconBg}
              iconColor={item.iconColor}
              title={item.title}
              onDownload={() => handleDownload(item.title)}
              onView={() => handleView(item.title)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
    marginTop: 4,
  },
  pageTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  pageSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    marginBottom: 2,
  },
  tabContent: {
    gap: 12,
  },
  preparedSubContent: {
    gap: 10,
  },
  section: {
    gap: 10,
  },
  completedHeading: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
});
