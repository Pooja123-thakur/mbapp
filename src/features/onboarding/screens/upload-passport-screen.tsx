import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import {
  PassportDetailsEntryForm,
  type PassportDetailsEntryFormHandle,
  type PassportDetailsEntryValues,
} from '@/features/onboarding/components/passport-details-entry-form';
import { PassportPhotoPreviewModal } from '@/features/onboarding/components/passport-photo-preview-modal';
import { PassportUploadStatusCard } from '@/features/onboarding/components/passport-upload-status-card';
import { useOnboardingFlowConfig } from '@/features/onboarding/hooks/useOnboardingFlowConfig';
import { usePassportProcessing } from '@/features/onboarding/hooks/usePassportProcessing';
import { usePassportUploadMachine } from '@/features/onboarding/hooks/usePassportUploadMachine';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import { usePassportOcrStore } from '@/features/onboarding/store/passportOcrStore';
import { useVisaApplicationStore } from '@/features/onboarding/store/visaApplicationStore';
import { useSlotBookingStore } from '@/features/slots/store/slotBookingStore';
import {
  type PickedImage,
  pickImageFromCamera,
  pickImageFromLibrary,
  requestCameraPermission,
} from '@/services/imagePicker';

type ScreenMode = 'upload' | 'details';

export function UploadPassportScreen() {
  const router = useRouter();
  const { finishOnboarding } = useAuthNavigation();
  const flow = useOnboardingStore((state) => state.flow);
  const isVisaPrep = flow === 'visa_preparation';
  const isSlotBooking = useSlotBookingStore((state) => state.isActive);
  const selectedSlotPackage = useSlotBookingStore(
    (state) => state.selectedPackage,
  );
  const { passportUpload, passportDetails, isAppointmentSlotBookingFlow } =
    useOnboardingFlowConfig();

  const { state, startUpload, retryUpload, isReadyToContinue } =
    usePassportUploadMachine();
  const setUploadedImage = usePassportOcrStore(
    (state) => state.setUploadedImage,
  );
  const clearPassportOcr = usePassportOcrStore(
    (state) => state.clearPassportOcr,
  );
  const setPrimaryTraveller = useVisaApplicationStore(
    (state) => state.setPrimaryTraveller,
  );
  const {
    state: processingState,
    isProcessing,
    start: startProcessing,
  } = usePassportProcessing();

  const detailsFormRef = useRef<PassportDetailsEntryFormHandle>(null);
  const detailsScrollRef = useRef<ScrollView>(null);
  const [mode, setMode] = useState<ScreenMode>('upload');
  const [autofillFromOcr, setAutofillFromOcr] = useState(false);
  const [passportImageUri, setPassportImageUri] = useState<string | null>(null);
  const [pendingImage, setPendingImage] = useState<PickedImage | null>(null);
  const [pendingSource, setPendingSource] = useState<
    'library' | 'camera' | null
  >(null);

  const stepConfig = mode === 'details' ? passportDetails : passportUpload;

  const handleImagePicked = (
    picked: PickedImage,
    source: 'library' | 'camera',
  ) => {
    setPendingSource(source);
    setPendingImage(picked);
  };

  const handlePickFromLibrary = async () => {
    const picked = await pickImageFromLibrary({
      allowsEditing: false,
      quality: 0.9,
    });
    if (!picked) return;
    handleImagePicked(picked, 'library');
  };

  const handleTakePhoto = async () => {
    const permission = await requestCameraPermission();
    if (!permission.granted) {
      toast.info('Camera permission is required to take a passport photo.');
      return;
    }

    const picked = await pickImageFromCamera({
      allowsEditing: false,
      quality: 0.9,
    });
    if (!picked) return;
    handleImagePicked(picked, 'camera');
  };

  const handleCropPhoto = async () => {
    toast.info(
      'Drag to frame your passport, then tap the checkmark or Done to confirm the crop.',
    );

    const picked =
      pendingSource === 'camera'
        ? await pickImageFromCamera({ allowsEditing: true, quality: 0.9 })
        : await pickImageFromLibrary({ allowsEditing: true, quality: 0.9 });

    if (!picked) return;
    setPendingImage(picked);
  };

  const handleChooseAnother = () => {
    const source = pendingSource;
    setPendingImage(null);
    setPendingSource(null);

    if (source === 'camera') {
      void handleTakePhoto();
      return;
    }

    if (source === 'library') {
      void handlePickFromLibrary();
    }
  };

  const handleConfirmPhoto = () => {
    if (!pendingImage) return;

    startUpload({
      fileName: pendingImage.fileName,
      uri: pendingImage.uri,
    });
    setPendingImage(null);
    setPendingSource(null);
  };

  const openDetailsFromUpload = (
    uri: string,
    fileName: string,
    withOcr: boolean,
  ) => {
    setUploadedImage({ uri, fileName });
    setPassportImageUri(uri);
    setAutofillFromOcr(withOcr);
    setMode('details');
  };

  const handleUploadContinue = () => {
    if (!state.file) return;

    openDetailsFromUpload(state.file.uri, state.file.name, true);
  };

  const handleManualEntry = () => {
    clearPassportOcr();
    setPassportImageUri(null);
    setAutofillFromOcr(false);
    setMode('details');
  };

  useEffect(() => {
    if (mode !== 'details' || !autofillFromOcr || !passportImageUri) {
      return;
    }

    void startProcessing();
  }, [autofillFromOcr, mode, passportImageUri, startProcessing]);

  const handleDetailsUploadSuccess = (picked: PickedImage) => {
    const fileName = picked.fileName ?? 'passport-image.png';
    setUploadedImage({ uri: picked.uri, fileName });
    setPassportImageUri(picked.uri);
    setAutofillFromOcr(true);
  };

  const handleDetailsPickFromLibrary = async () => {
    const picked = await pickImageFromLibrary({
      allowsEditing: false,
      quality: 0.9,
    });
    if (!picked) return;
    handleDetailsUploadSuccess(picked);
  };

  const handleDetailsTakePhoto = async () => {
    const permission = await requestCameraPermission();
    if (!permission.granted) {
      toast.info('Camera permission is required to take a passport photo.');
      return;
    }

    const picked = await pickImageFromCamera({
      allowsEditing: false,
      quality: 0.9,
    });
    if (!picked) return;
    handleDetailsUploadSuccess(picked);
  };

  const persistPrimaryTraveller = (values: PassportDetailsEntryValues) => {
    if (!values.nationality) return;

    setPrimaryTraveller({
      firstName: values.firstName,
      lastName: values.lastName || values.firstName,
      passportNumber: values.passportNumber,
      nationality: values.nationality,
    });
  };

  const handleDetailsSubmit = (values: PassportDetailsEntryValues) => {
    if (!values.nationality) return;

    persistPrimaryTraveller(values);

    if (isSlotBooking && selectedSlotPackage === 'appointment_slot') {
      router.push('/onboarding/prepare-visa-appointment');
      return;
    }

    if (isVisaPrep) {
      router.push('/onboarding/whos-traveling');
      return;
    }

    if (isSlotBooking) {
      router.push('/onboarding/whos-traveling');
      return;
    }

    finishOnboarding();
  };

  const handleBack = () => {
    if (mode === 'details') {
      setMode('upload');
      return;
    }

    router.back();
  };

  const isManualDetailsEntry =
    mode === 'details' && passportImageUri == null && !autofillFromOcr;

  const shellTitle =
    mode === 'upload'
      ? isAppointmentSlotBookingFlow
        ? 'Upload Passport'
        : isVisaPrep
          ? 'Upload Passport'
          : 'Upload your Passport'
      : isManualDetailsEntry
        ? 'Enter Passport Details'
        : "We've fetched your passport details";

  const shellSubtitle =
    mode === 'upload'
      ? 'Auto-fill your details instantly. Your data stays encrypted and is never shared'
      : isManualDetailsEntry
        ? 'Add your information exactly as shown on your passport.'
        : 'Update any details below if something looks incorrect.';

  return (
    <OnboardingShell
      title={shellTitle}
      subtitle={shellSubtitle}
      subtitleClassName="text-[16px] leading-6 text-[#7d8393]"
      stepLabel={stepConfig.stepLabel}
      currentStep={stepConfig.currentStep}
      totalSteps={stepConfig.totalSteps}
      footerPinnedToBottom
      keyboardAvoiding={mode === 'details'}
      scrollRef={mode === 'details' ? detailsScrollRef : undefined}
      onBack={handleBack}
      footer={
        mode === 'upload' ? (
          <View className="gap-3">
            <Button
              label="Upload"
              variant="primary"
              disabled={!isReadyToContinue}
              onPress={handleUploadContinue}
            />
            <Pressable
              accessibilityRole="button"
              onPress={handleManualEntry}
              className="min-h-[48px] items-center justify-center rounded-btn border border-[#d6deee] bg-[#edf1f8] px-4 py-3 active:bg-[#e3e9f4]"
            >
              <Text className="text-[15px] font-medium text-[#386EFF]">
                Or add details manually
              </Text>
            </Pressable>
          </View>
        ) : (
          <Button
            label="Save & Continue"
            variant="primary"
            onPress={() => detailsFormRef.current?.submit()}
          />
        )
      }
    >
      {mode === 'upload' ? (
        <>
          <View className="rounded-2xl border border-dashed border-[#ced4e5] bg-white px-4 py-6">
            <Text className="text-center text-[17px] font-semibold text-[#386EFF]">
              Browse your file to upload!
            </Text>
            <Text className="mt-2 text-center text-[12px] leading-5 text-[#8c95ac]">
              Supported Format: SVG, JPG, PNG (10mb each)
            </Text>

            <View className="mt-5 items-center">
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  void handlePickFromLibrary();
                }}
                className="min-h-[38px] flex-row items-center gap-2 rounded-full bg-brand-500 px-5 py-2 active:bg-brand-600"
              >
                <Text className="text-sm font-medium text-white">
                  Browse File
                </Text>
                <Ionicons name="cloud-upload-outline" size={16} color="#fff" />
              </Pressable>
            </View>
          </View>

          {state.file ? (
            <View className="mt-5">
              <PassportUploadStatusCard
                phase={state.phase}
                progress={state.progress}
                fileName={state.file.name}
                sizeLabel={state.file.sizeLabel}
                onRetry={retryUpload}
              />
            </View>
          ) : null}

          <View className={state.file ? 'mt-2 mb-6' : 'mt-6 mb-6'}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void handleTakePhoto();
              }}
              className="min-h-[50px] flex-row items-center justify-center gap-2 rounded-btn border border-[#d6deee] bg-[#edf1f8] px-4 py-3 active:bg-[#e3e9f4]"
            >
              <Text className="text-[15px] font-medium text-[#386EFF]">
                Take photo
              </Text>
              <Ionicons name="camera-outline" size={17} color="#386EFF" />
            </Pressable>
          </View>

          <View className="rounded-2xl border border-[#cad7ff] bg-[#f4f7ff] px-4 py-5">
            <View className="mb-3 flex-row items-center gap-2">
              <View className="h-6 w-6 items-center justify-center rounded-full bg-[#dce7ff]">
                <Ionicons name="sparkles-outline" size={14} color="#386EFF" />
              </View>
              <Text className="text-xl font-semibold text-[#1e1f26]">
                Tips for a good scan
              </Text>
            </View>
            <Text className="mb-1.5 text-[14px] leading-6 text-[#5f677a]">
              • Place passport on a flat, dark surface
            </Text>
            <Text className="mb-1.5 text-[14px] leading-6 text-[#5f677a]">
              • Make sure all text is sharp and readable
            </Text>
            <Text className="text-[14px] leading-6 text-[#5f677a]">
              • Avoid reflections or partial covers
            </Text>
          </View>
        </>
      ) : (
        <PassportDetailsEntryForm
          ref={detailsFormRef}
          scrollRef={detailsScrollRef}
          passportImageUri={passportImageUri}
          isProcessing={isProcessing}
          autofillFromOcr={autofillFromOcr && processingState === 'completed'}
          onScanPassport={() => {
            void handleDetailsTakePhoto();
          }}
          onUploadFile={() => {
            void handleDetailsPickFromLibrary();
          }}
          onSubmit={handleDetailsSubmit}
        />
      )}

      <PassportPhotoPreviewModal
        visible={pendingImage != null}
        imageUri={pendingImage?.uri ?? null}
        onConfirm={handleConfirmPhoto}
        onCrop={() => {
          void handleCropPhoto();
        }}
        onRetake={handleChooseAnother}
        onClose={() => {
          setPendingImage(null);
          setPendingSource(null);
        }}
      />
    </OnboardingShell>
  );
}
