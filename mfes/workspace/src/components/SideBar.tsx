import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import AppsOutlinedIcon from '@mui/icons-material/AppsOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import OutlinedFlagOutlinedIcon from '@mui/icons-material/OutlinedFlagOutlined';
import PreviewOutlinedIcon from '@mui/icons-material/PreviewOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import {
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import Image from 'next/image';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import logo from '/public/logo.png';
import { Role } from '@workspace/utils/app.constant';
import { getLocalStoredUserRole } from '@workspace/services/LocalStorageService';
import { TENANT_DATA, isSecondChanceTenant } from '@workspace/utils/app.constant';
import TenantService from '@workspace/services/TenantService';
import NewEditorToggle from './NewEditorToggle';
const route = process.env.NEXT_PUBLIC_WORKSPACE_ROUTES;
import aiAssessment from '../assets/images/assessment.svg';

let isAdmin: boolean;
let isSCP: boolean;
if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
  isSCP = isSecondChanceTenant(localStorage.getItem('program'));
}
if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
  isAdmin = localStorage.getItem('adminInfo') ? true : false;
}

interface SidebarProps {
  selectedKey: string;
  onSelect: (key: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ selectedKey, onSelect }) => {
  const [userRole, setUserRole] = useState<Role | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tenantName, setTenantName] = useState();
  const router = useRouter();
  const theme = useTheme<any>();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [showHeader, setShowHeader] = useState<boolean | null>(null);

  useEffect(() => {
    setUserRole(getLocalStoredUserRole());
    const userData = localStorage.getItem('userData');
    const headerValue = localStorage.getItem('showHeader');
    setShowHeader(headerValue === 'true');
    const tenant = userData ? JSON.parse(userData) : null;
    const selectedTenantId = localStorage.getItem('tenantId');
    const selectedTenant =
      tenant?.tenantData?.find((t: any) => t?.tenantId === selectedTenantId) ||
      tenant?.tenantData?.[0];
    setTenantName(selectedTenant?.tenantName);
  }, []);

  if (userRole === null) return null;

  const menuItems = [
    { text: 'Create', key: 'create', icon: <AddOutlinedIcon /> },
    { text: 'Drafts', key: 'draft', icon: <CreateOutlinedIcon /> },
    ...(userRole !== Role.CCTA && userRole !== Role.CENTRAL_ADMIN
      ? [
          {
            text: 'Submitted for Review',
            key: 'submitted',
            icon: <PreviewOutlinedIcon />,
          },
        ]
      : []),
    ...(userRole === Role.CCTA || userRole === Role.CENTRAL_ADMIN
      ? [
          {
            text: 'Up for Review',
            key: 'up-review',
            icon: <PreviewOutlinedIcon />,
          },
        ]
      : []),
    {
      text: 'My Published Contents',
      key: 'publish',
      icon: <OutlinedFlagOutlinedIcon />,
    },
    { text: 'All My Contents', key: 'allContents', icon: <AppsOutlinedIcon /> },
    {
      text: 'Discover Contents',
      key: 'discover-contents',
      icon: <ManageSearchIcon />,
    },
     {
      text: 'Content Library',
      key: 'content-library',
      icon: <ManageSearchIcon />,
     },
...(isSCP
      ? [
          {
            text: 'Assessments',
            key: 'ai-assessments',
            icon: (
              <Image
                src={aiAssessment}
                alt="Assessment Icon"
                width={24}
                height={24}
              />
            ),
          },
        ]
      : []),
    {
      text: 'Bulk Import',
      key: 'bulk-import',
      icon: <UploadFileOutlinedIcon />,
    },
  ];

  const handleNavigation = (key: string) => {
    // Clear filter retention if navigating away from content-library
    if (key !== 'content-library') {
      localStorage.removeItem('contentLibraryFilters');
      localStorage.removeItem('contentLibrarySelectedNames');
    }
    
    // Clear filter retention if navigating away from discover-contents
    if (key !== 'discover-contents') {
      localStorage.removeItem('discoverContentsFilters');
      localStorage.removeItem('discoverContentsSelectedNames');
    }
    
    // Clear filter retention if navigating away from allContents
    if (key !== 'allContents') {
      localStorage.removeItem('allContentsFilters');
      localStorage.removeItem('allContentsSelectedNames');
    }
    
    // Clear filter retention if navigating away from draft
    if (key !== 'draft') {
      localStorage.removeItem('draftFilters');
      localStorage.removeItem('draftSelectedNames');
    }
    
    // Clear filter retention if navigating away from up-review
    if (key !== 'up-review') {
      localStorage.removeItem('upReviewFilters');
      localStorage.removeItem('upReviewSelectedNames');
    }
    
    router.push(`/workspace/content/${key}`);
    localStorage.setItem('selectedFilters', JSON.stringify([]));
    onSelect(key);
    if (isMobile) setDrawerOpen(false);
  };

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  const goBack = () => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const userInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
      console.log('userInfo', userInfo);
      if ((userInfo?.role === Role.SCTA || userInfo?.role === Role.CCTA) && isSCP) {
        // router.push("/course-planner");
        window.parent.location.href = `${route}course-planner`;
      }  else        window.parent.location.href = `${route}faqs`;


    }
  };

  const drawerContent = (
    <Box
      display="inline-block"
      padding="1rem 0.5rem 0.5rem"
      width="284px !important"
      height="100%"
      sx={{
        fontSize: '16px',
        '@media (max-width: 900px)': {
          background: 'linear-gradient(to bottom, white, #F8EFDA)',
          fontSize: '12px',
        },
      }}
    >
      <Box
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
      >
        {showHeader ? (
          <img src="/logo.png" alt="logo" height={60} />
        ) : (
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Typography
              variant="h2"
              sx={{
                color: '#635E57',
                marginRight: '10px',

                fontSize: '22px',
                fontWeight: 400,
                '@media (max-width: 900px)': { paddingLeft: '34px' },
              }}
            >
              Workspace
            </Typography>
          </Box>
        )}
      </Box>
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        paddingTop={'1rem'}
      >
        { (
          <Box display="flex" alignItems="center">
            <ListItemIcon>
              <IconButton onClick={goBack}>
                <ArrowBackIcon sx={{ color: '#635E57' }} />
              </IconButton>
            </ListItemIcon>
            <Typography
              variant="h2"
              fontSize={'16px'}
              sx={{ color: theme.palette.warning['100'], fontWeight: 500 }}
            >
              Exit Workspace
            </Typography>
          </Box>
        )}
        {isMobile && (
          <IconButton onClick={toggleDrawer}>
            <CloseIcon />
          </IconButton>
        )}
      </Box>
      <NewEditorToggle />
      <List>
        {menuItems.map((item) => (
          <ListItemButton
            sx={{
              gap: '4px',
              width: '100%',
              display: 'flex',
              justifyContent: 'flex-start',
              borderRadius: '4rem',
              backgroundColor:
                selectedKey === item.key
                  ? 'var(--mui-palette-primary-main)'
                  : 'transparent',
              color: '#000',

              fontSize: '16px !important',

              '&:hover': {
                background:
                  selectedKey === item.key
                    ? 'var(--mui-palette-primary-main)'
                    : 'transparent',
              },
              margin: selectedKey === item.key ? '10px 0' : '0',
            }}
            key={item?.key}
            onClick={() => handleNavigation(item?.key)}
          >
            <ListItemIcon
              sx={{
                color:
                  selectedKey === item?.key
                    ? '#2E1500'
                    : theme.palette.warning.A200,
                minWidth: '40px',
                fontWeight: selectedKey === item?.key ? '500' : '500',
                fontSize: '16px !important',
              }}
            >
              {item?.icon}
            </ListItemIcon>
            <ListItemText
              className="menu-list-content"
              primaryTypographyProps={{
                fontSize: '16px',
                fontFamily: 'Poppins',
                fontWeight: selectedKey === item?.key ? '600' : '500',
                color: 'black',
              }}
              primary={item?.text}
            />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <>
      {isMobile ? (
        <>
          <MenuIcon
            sx={{
              margin: 2,
              cursor: 'pointer',
              color: isAdmin ? 'black' : 'black',
            }}
            onClick={toggleDrawer}
          />

          <Drawer
            anchor="left"
            sx={{
              width: '284px',
              // background: "linear-gradient(to bottom, white, #F8EFDA)",
            }}
            open={drawerOpen}
            onClose={toggleDrawer}
            ModalProps={{
              keepMounted: true, // Improves performance on mobile
            }}
          >
            {drawerContent}
          </Drawer>
        </>
      ) : (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-start',
            width: 284,
          }}
        >
          {drawerContent}
        </Box>
      )}
    </>
  );
};

export default Sidebar;
