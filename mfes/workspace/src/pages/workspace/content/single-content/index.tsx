import React, { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { useRouter } from 'next/router';
import { Box, useTheme } from '@mui/material';
import useTenantConfig from '../../../../hooks/useTenantConfig';
import {
  getLocalStoredChannelId,
  getLocalStoredUserId,
  getLocalStoredUserName,
} from '../../../../services/LocalStorageService';
import WorkspaceHeader from '../../../../components/WorkspaceHeader';

// Built in the content-editor repo (`npm run build:all` + `npm run publish:webcomponents`)
// and copied to public/webcomponents.
const SINGLE_CONTENT_SCRIPT = '/webcomponents/editor-single-content.iife.js';

// The editor calls `{base_url}/action/*`, `{base_url}/api/multipart-upload/*` and
// `{base_url}/sbplayer/libs/content-player-v2/`. On the portal these all live on the site root,
// so the default is '' (same origin, root). Override with NEXT_PUBLIC_SINGLE_EDITOR_BASE_URL.
const EDITOR_BASE_URL = process.env.NEXT_PUBLIC_SINGLE_EDITOR_BASE_URL ?? '';

const PRIMARY_CATEGORIES = [
  {
    name: 'Learning Resource',
    value: 'Learning Resource',
    MUIicon: 'DescriptionOutlined',
    Description: 'PDFs, videos, audio files, documents',
  },
  {
    name: 'Story',
    value: 'Story',
    MUIicon: 'ImportContactsOutlined',
    Description: 'Stories, case studies, examples',
  },
  {
    name: 'Interactive',
    value: 'Interactive',
    MUIicon: 'SportsEsportsOutlined',
    Description: 'H5P, HTML ZIP, interactive exercises',
  },
  {
    name: 'Activity',
    value: 'Activity',
    MUIicon: 'EditOutlined',
    Description: 'Worksheets, exercises, hands-on tasks',
  },
];

const DEFAULT_RETURN_PAGE = '/workspace/content/create';

/**
 * New single content editor (`<single-content-editor>`), used when the "New editor" switch is on.
 * `?identifier=do_…` opens that content on the metadata step; without it, the create flow starts.
 */
const SingleContentEditorPage = () => {
  const router = useRouter();
  const theme = useTheme();
  const tenantConfig = useTenantConfig();
  const editorRef = useRef<HTMLElement | null>(null);
  const [showHeader, setShowHeader] = useState<boolean | null>(null);
  const identifier =
    typeof router.query.identifier === 'string' ? router.query.identifier : undefined;

  useEffect(() => {
    setShowHeader(localStorage.getItem('showHeader') === 'true');
  }, []);

  // `config` is an object property; wait for the element to be defined so the class setter is used.
  // Set again once the tenant config arrives. Until then the channel comes from localStorage, and the
  // editor reads `/api/tenantConfig` itself for anything still missing.
  useEffect(() => {
    if (!router.isReady) return;
    let cancelled = false;
    customElements.whenDefined('single-content-editor').then(() => {
      if (cancelled || !editorRef.current) return;
      (editorRef.current as any).config = {
        base_url: EDITOR_BASE_URL,
        channel: tenantConfig?.CHANNEL_ID || getLocalStoredChannelId() || undefined,
        framework: tenantConfig?.CONTENT_FRAMEWORK || undefined,
        userId: getLocalStoredUserId(),
        userName: getLocalStoredUserName(),
        primaryCategories: PRIMARY_CATEGORIES,
        ...(identifier ? { do_id: identifier } : {}),
        theme: {
          primary: theme.palette.primary.main,
          secondary: theme.palette.secondary.main,
          buttonShape: 'rounded',
        },
      };
    });
    return () => {
      cancelled = true;
    };
  }, [router.isReady, tenantConfig, identifier, theme]);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;

    // `previousPage` is set by the list/create pages: a full URL or a path without the basePath.
    const goBack = () => {
      const previous = sessionStorage.getItem('previousPage');
      if (previous && /^https?:\/\//i.test(previous)) window.location.href = previous;
      else router.push(previous || DEFAULT_RETURN_PAGE);
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleSubmitted = () => {
      // Leave the "Sent for review" screen visible for a moment.
      timer = setTimeout(() => router.push('/workspace/content/submitted'), 1500);
    };
    const handleError = (e: Event) =>
      console.error('single-content-editor error:', (e as CustomEvent).detail);

    el.addEventListener('single-content:cancel', goBack);
    el.addEventListener('single-content:submitted', handleSubmitted);
    el.addEventListener('single-content:error', handleError);
    return () => {
      if (timer) clearTimeout(timer);
      el.removeEventListener('single-content:cancel', goBack);
      el.removeEventListener('single-content:submitted', handleSubmitted);
      el.removeEventListener('single-content:error', handleError);
    };
  }, [router]);

  return (
    <>
      <Script
        src={`${router.basePath}${SINGLE_CONTENT_SCRIPT}`}
        strategy="afterInteractive"
      />
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        {showHeader && <WorkspaceHeader />}
        <Box sx={{ flex: 1, minHeight: 0 }}>
          {React.createElement('single-content-editor', {
            ref: editorRef,
            style: {
              display: 'block',
              width: '100%',
              height: '100%',
              overflowY: 'auto',
            },
          })}
        </Box>
      </Box>
    </>
  );
};

export default SingleContentEditorPage;
