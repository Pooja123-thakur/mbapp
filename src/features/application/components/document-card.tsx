import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ApplicationSegmentedControl } from '@/features/application/components/application-form-fields';
import type {
  CapturedDetailField,
  DocumentStatus,
  TravelDocumentDetail,
} from '@/features/application/constants/documents-step-data';

type PrepareChoice = 'prepare' | 'upload';

function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  if (status === 'ready') {
    return (
      <View style={[styles.badge, styles.badgeReady]}>
        <View style={styles.badgeDotReady} />
        <Text style={styles.badgeTextReady}>Ready</Text>
      </View>
    );
  }

  if (status === 'generating') {
    return (
      <View style={[styles.badge, styles.badgeGenerating]}>
        <Text style={styles.badgeTextGenerating}>Generating</Text>
      </View>
    );
  }

  if (status === 'optional') {
    return (
      <View style={[styles.badge, styles.badgeOptional]}>
        <Text style={styles.badgeTextOptional}>optional</Text>
      </View>
    );
  }

  if (status === 'required') {
    return (
      <View style={[styles.badge, styles.badgeRequired]}>
        <Text style={styles.badgeTextRequired}>Required</Text>
      </View>
    );
  }

  return (
    <View style={[styles.badge, styles.badgeMissing]}>
      <View style={styles.badgeDotMissing} />
      <Text style={styles.badgeTextMissing}>Missing</Text>
    </View>
  );
}

type DocumentIconHeaderProps = {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  status?: DocumentStatus;
  captured?: boolean;
};

function DocumentIconHeader({
  icon,
  iconBg,
  iconColor,
  title,
  status,
  captured,
}: DocumentIconHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={styles.headerCopy}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {status ? <DocumentStatusBadge status={status} /> : null}
        </View>
        {captured ? (
          <View style={styles.capturedBadge}>
            <Ionicons name="sparkles" size={12} color="#22A06B" />
            <Text style={styles.capturedText}>Capture from application</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

type UploadCardBodyProps = {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  status: DocumentStatus;
  onUpload?: () => void;
};

function ForYouUploadCardBody({
  icon,
  iconBg,
  iconColor,
  title,
  description,
  status,
  onUpload,
}: UploadCardBodyProps) {
  return (
    <View style={styles.forYouRow}>
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={styles.uploadBodyCopy}>
        <Text style={styles.uploadTitle}>{title}</Text>
        <Text numberOfLines={3} style={styles.uploadDescription}>
          {description}
        </Text>
        <View style={styles.statusActionRow}>
          <DocumentStatusBadge status={status} />
          <UploadCardButton onPress={onUpload} />
        </View>
      </View>
    </View>
  );
}

function UploadCardButton({ onPress }: { onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.uploadButton}
    >
      <Ionicons name="cloud-upload-outline" size={14} color="#fff" />
      <Text style={styles.uploadButtonText}>Upload</Text>
    </Pressable>
  );
}

type UploadDocumentCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  status: DocumentStatus;
  acceptedHint?: string;
  acceptedMoreLabel?: string;
  acceptedMoreDocuments?: string[];
  onUpload?: () => void;
};

export function UploadDocumentCard({
  icon,
  iconBg,
  iconColor,
  title,
  description,
  status,
  acceptedHint,
  acceptedMoreLabel,
  acceptedMoreDocuments,
  onUpload,
}: UploadDocumentCardProps) {
  const [showMoreAccepted, setShowMoreAccepted] = useState(false);
  const hasMoreAccepted =
    Boolean(acceptedMoreLabel) && (acceptedMoreDocuments?.length ?? 0) > 0;

  return (
    <View style={styles.uploadCard}>
      <ForYouUploadCardBody
        description={description}
        icon={icon}
        iconBg={iconBg}
        iconColor={iconColor}
        status={status}
        title={title}
        onUpload={onUpload}
      />
      {acceptedHint ? (
        <View style={styles.acceptedFooter}>
          <Text style={styles.acceptedHint}>
            {acceptedHint}
            {showMoreAccepted && acceptedMoreDocuments?.length
              ? `, ${acceptedMoreDocuments.join(', ')}`
              : ''}
            {hasMoreAccepted && !showMoreAccepted ? (
              <Text
                accessibilityRole="button"
                onPress={() => setShowMoreAccepted(true)}
                style={styles.acceptedMoreToggle}
              >
                {' '}
                {acceptedMoreLabel}
              </Text>
            ) : null}
            {hasMoreAccepted && showMoreAccepted ? (
              <Text
                accessibilityRole="button"
                onPress={() => setShowMoreAccepted(false)}
                style={styles.acceptedMoreToggle}
              >
                {' '}
                less
              </Text>
            ) : null}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export function OptionalUploadDocumentCard(
  props: Omit<
    UploadDocumentCardProps,
    'status' | 'acceptedHint' | 'acceptedMoreLabel'
  >,
) {
  return <UploadDocumentCard {...props} status="optional" />;
}

type CapturedDocumentCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  details?: CapturedDetailField[];
};

export function CapturedDocumentCard({
  icon,
  iconBg,
  iconColor,
  title,
  details = [],
}: CapturedDocumentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const hasDetails = details.length > 0;

  return (
    <View style={styles.card}>
      <View style={styles.capturedRow}>
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
          <Ionicons name={icon} size={18} color={iconColor} />
        </View>
        <View style={styles.capturedCopy}>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.statusActionRow}>
            <View style={styles.capturedBadge}>
              <Ionicons name="sparkles" size={12} color="#22A06B" />
              <Text style={styles.capturedText}>Capture from application</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              disabled={!hasDetails}
              onPress={() => setExpanded((current) => !current)}
              style={styles.viewButton}
            >
              <Ionicons
                name={expanded ? 'eye-off-outline' : 'eye-outline'}
                size={14}
                color="#386EFF"
              />
              <Text style={styles.viewButtonText}>
                {expanded ? 'Hide' : 'View'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {expanded && hasDetails ? (
        <View style={styles.capturedDetails}>
          {details.map((field) => (
            <View key={field.label} style={styles.capturedDetailRow}>
              <Text style={styles.capturedDetailLabel}>{field.label}</Text>
              <Text style={styles.capturedDetailValue}>{field.value}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

type ReadyDocumentCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  onView?: () => void;
  onDownload?: () => void;
};

export function ReadyDocumentCard({
  icon,
  iconBg,
  iconColor,
  title,
  description,
  onView,
  onDownload,
}: ReadyDocumentCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.readyRow}>
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
          <Ionicons name={icon} size={18} color={iconColor} />
        </View>
        <View style={styles.readyCopy}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            <DocumentStatusBadge status="ready" />
          </View>
          <Text style={styles.description}>{description}</Text>
        </View>
      </View>
      <View style={styles.actionsEnd}>
        <Pressable
          accessibilityRole="button"
          onPress={onView}
          style={styles.viewButton}
        >
          <Ionicons name="eye-outline" size={14} color="#386EFF" />
          <Text style={styles.viewButtonText}>View</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onDownload}
          style={styles.downloadButton}
        >
          <Ionicons name="download-outline" size={14} color="#fff" />
          <Text style={styles.downloadButtonText}>Download</Text>
        </Pressable>
      </View>
    </View>
  );
}

type TravelDocumentCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  details: TravelDocumentDetail[];
  onView?: () => void;
  onDownload?: () => void;
};

export function TravelDocumentCard({
  icon,
  iconBg,
  iconColor,
  title,
  description,
  details,
  onView,
  onDownload,
}: TravelDocumentCardProps) {
  return (
    <View style={styles.card}>
      <DocumentIconHeader
        icon={icon}
        iconBg={iconBg}
        iconColor={iconColor}
        status="ready"
        title={title}
      />
      <Text style={styles.description}>{description}</Text>

      <View style={styles.travelDetails}>
        {details.map((detail) => (
          <View
            key={`${detail.label}-${detail.value}`}
            style={styles.travelDetailRow}
          >
            <Ionicons color="#386EFF" name={detail.icon} size={14} />
            <Text style={styles.travelDetailText}>
              {detail.label}:{' '}
              <Text style={styles.travelDetailValue}>{detail.value}</Text>
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.actionsEnd}>
        <Pressable
          accessibilityRole="button"
          onPress={onView}
          style={styles.viewButton}
        >
          <Ionicons name="eye-outline" size={14} color="#386EFF" />
          <Text style={styles.viewButtonText}>View</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onDownload}
          style={styles.downloadButton}
        >
          <Ionicons name="download-outline" size={14} color="#fff" />
          <Text style={styles.downloadButtonText}>Download</Text>
        </Pressable>
      </View>
    </View>
  );
}

type PreparedChoiceDocumentCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  status: DocumentStatus;
  choice: PrepareChoice;
  onChangeChoice: (choice: PrepareChoice) => void;
  generatingMessage?: string;
  infoMessage?: string;
  estimatedTime?: string;
  onUpload?: () => void;
};

export function PreparedChoiceDocumentCard({
  icon,
  iconBg,
  iconColor,
  title,
  description,
  status,
  choice,
  onChangeChoice,
  generatingMessage,
  infoMessage,
  estimatedTime,
  onUpload,
}: PreparedChoiceDocumentCardProps) {
  const showUploadArea = choice === 'upload';
  const showGenerating =
    choice === 'prepare' && (generatingMessage || infoMessage);
  const displayStatus =
    choice === 'upload' && status === 'generating' ? 'missing' : status;

  return (
    <View style={styles.card}>
      <DocumentIconHeader
        icon={icon}
        iconBg={iconBg}
        iconColor={iconColor}
        status={displayStatus}
        title={title}
      />
      <Text style={styles.description}>{description}</Text>

      <ApplicationSegmentedControl
        options={[
          { label: 'Prepare For Me', value: 'prepare' },
          { label: "I'll Upload My Own", value: 'upload' },
        ]}
        value={choice}
        onChange={onChangeChoice}
      />

      {showUploadArea ? (
        <Pressable
          accessibilityRole="button"
          onPress={onUpload}
          style={styles.uploadDropzone}
        >
          <Ionicons name="cloud-upload-outline" size={22} color="#386EFF" />
          <Text style={styles.uploadDropzoneTitle}>Upload your file</Text>
          <Text style={styles.uploadDropzoneHint}>
            PDF, JPG, PNG · Max 10 MB
          </Text>
          <View style={styles.uploadDropzoneButton}>
            <Text style={styles.uploadDropzoneButtonText}>Upload</Text>
          </View>
        </Pressable>
      ) : null}

      {showGenerating ? (
        <View
          style={[
            styles.infoBanner,
            infoMessage ? styles.infoBannerBlue : styles.infoBannerOrange,
          ]}
        >
          <Ionicons
            color={infoMessage ? '#386EFF' : '#E67E22'}
            name="information-circle-outline"
            size={16}
          />
          <Text
            style={[
              styles.infoBannerText,
              infoMessage
                ? styles.infoBannerTextBlue
                : styles.infoBannerTextOrange,
            ]}
          >
            {infoMessage ?? generatingMessage}
          </Text>
        </View>
      ) : null}

      {estimatedTime ? (
        <Text style={styles.estimatedTime}>{estimatedTime}</Text>
      ) : null}
    </View>
  );
}

export function DocumentsSectionHeader({
  title,
  count,
}: {
  title: string;
  count: number;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBadge}>
        <Text style={styles.sectionBadgeText}>{count}</Text>
      </View>
      <View style={styles.sectionLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    padding: 14,
    gap: 12,
  },
  uploadCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    padding: 14,
    gap: 12,
  },
  forYouRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  uploadBodyCopy: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  statusActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  uploadTitle: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  uploadDescription: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    flexShrink: 1,
  },
  capturedRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  capturedCopy: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  readyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  readyCopy: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  capturedDetails: {
    borderTopWidth: 1,
    borderTopColor: '#eef2f8',
    paddingTop: 12,
    gap: 10,
  },
  capturedDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  capturedDetailLabel: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  capturedDetailValue: {
    flex: 1.2,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    textAlign: 'right',
  },
  header: {
    flexDirection: 'row',
    gap: 10,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  headerCopy: {
    flex: 1,
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  description: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeReady: {
    backgroundColor: '#E8F8EF',
  },
  badgeMissing: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF4E8',
  },
  badgeGenerating: {
    backgroundColor: '#FFF4E8',
  },
  badgeRequired: {
    backgroundColor: '#FFF4E8',
  },
  badgeOptional: {
    alignSelf: 'flex-start',
    backgroundColor: '#f0f3f8',
  },
  badgeDotReady: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22A06B',
  },
  badgeDotMissing: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E67E22',
  },
  badgeTextReady: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#22A06B',
  },
  badgeTextMissing: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#E67E22',
  },
  badgeTextGenerating: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#E67E22',
  },
  badgeTextRequired: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#E67E22',
  },
  badgeTextOptional: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
    textTransform: 'lowercase',
  },
  capturedBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    backgroundColor: '#E8F8EF',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  capturedText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#22A06B',
  },
  acceptedFooter: {
    borderTopWidth: 1,
    borderTopColor: '#eef2f8',
    paddingTop: 10,
  },
  acceptedHint: {
    fontSize: 11,
    lineHeight: 16,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  acceptedMoreToggle: {
    fontSize: 11,
    lineHeight: 16,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  actionsEnd: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  travelDetails: {
    gap: 8,
  },
  travelDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  travelDetailText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  travelDetailValue: {
    fontFamily: 'Inter_600SemiBold',
    color: '#1a1a2e',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    backgroundColor: '#386EFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexShrink: 0,
  },
  uploadButtonText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    backgroundColor: '#EEF3FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexShrink: 0,
  },
  viewButtonText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    backgroundColor: '#386EFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  downloadButtonText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  uploadDropzone: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#B8CCFF',
    backgroundColor: '#F7FAFF',
    alignItems: 'center',
    padding: 16,
    gap: 6,
  },
  uploadDropzoneTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  uploadDropzoneHint: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  uploadDropzoneButton: {
    marginTop: 4,
    borderRadius: 10,
    backgroundColor: '#386EFF',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  uploadDropzoneButtonText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 12,
    padding: 12,
  },
  infoBannerOrange: {
    backgroundColor: '#FFF4E8',
  },
  infoBannerBlue: {
    backgroundColor: '#EEF3FF',
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
  },
  infoBannerTextOrange: {
    color: '#E67E22',
  },
  infoBannerTextBlue: {
    color: '#386EFF',
  },
  estimatedTime: {
    alignSelf: 'flex-end',
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  sectionBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#e8ecf5',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  sectionBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e8ecf5',
  },
});
