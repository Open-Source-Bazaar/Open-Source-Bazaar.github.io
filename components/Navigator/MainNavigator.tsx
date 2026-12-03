import {
  Container,
  Drawer,
  Image,
  Navbar,
  NavbarBrand,
  NavbarNav,
  NavbarToggler,
  NavItem,
  NavLink,
} from 'idea-react';
import { action, observable } from 'mobx';
import { textJoin } from 'mobx-i18n';
import { observer } from 'mobx-react';
import dynamic from 'next/dynamic';
import { AnchorHTMLAttributes, Component } from 'react';

import { DefaultImage } from '../../models/configuration';
import { i18n, I18nContext } from '../../models/Translation';
import styles from './MainNavigator.module.css';
import { MainNavigatorMenu } from './MainNavigatorMenu';
import { SearchBar } from './SearchBar';

const LanguageMenu = dynamic(() => import('./LanguageMenu'), { ssr: false });
const NAVIGATION_ID = 'main-navigation';
const DESKTOP_QUERY = '(min-width: 1024px)';

export interface NavigatorMenuItem extends Pick<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'title'
> {
  subs?: NavigatorMenuItem[];
}

const topNavBarMenu = ({ t }: typeof i18n): NavigatorMenuItem[] => [
  {
    title: t('about'),
    subs: [
      { href: '/article/about', title: t('about') },
      { href: '/article/history', title: t('history') },
      { href: '/article/code-of-conduct', title: t('code_of_conduct') },
    ],
  },
  {
    title: t('join_us'),
    subs: [
      { href: '/article/join-us', title: t('join_us') },
      {
        href: '/article/open-collaborator-award',
        title: t('open_collaborator_award'),
      },
      { href: '/volunteer', title: t('volunteer') },
    ],
  },
  {
    title: t('open_source_projects'),
    subs: [
      { href: '/project', title: t('self_developed_projects') },
      { href: '/search/project', title: t('bazaar_projects') },
      { href: '/issue', title: 'GitHub issues' },
      { href: '/license-filter', title: t('license_filter') },
      { href: '/finance', title: t('finance_page_title') },
    ],
  },
  {
    title: t('hackathon'),
    subs: [
      {
        href: 'https://github.com/Open-Source-Bazaar/Git-Hackathon-scaffold',
        title: textJoin('GitHub', t('hackathon')),
      },
      {
        href: '/search/activity?keywords=Hackathon',
        title: textJoin('Lark', t('hackathon')),
      },
      {
        href: 'https://test.hackathon.fcc-cd.dev/open-source',
        title: textJoin(t('hackathon'), t('open_source_projects')),
      },
    ],
  },
  { href: '/bounty', title: t('bounty') },
  {
    title: t('NGO'),
    subs: [
      {
        href: 'https://open-source-bazaar.feishu.cn/wiki/VGrMwiweVivWrHkTcvpcJTjjnoY',
        title: t('Open_Source_NGO_plan'),
      },
      { href: '/NGO', title: t('China_NGO_DB') },
    ],
  },
  {
    title: t('wiki'),
    subs: [
      { href: '/wiki', title: t('wiki') },
      { href: '/policy', title: t('policy') },
      { href: '/recipe', title: t('recipe') },
    ],
  },
  {
    href: '/open-library',
    title: t('open_library'),
  },
  {
    href: '/wuhan-2020',
    title: '武汉 2020',
  },
];

export interface MainNavigatorProps {
  menu?: NavigatorMenuItem[];
  pathname: string;
}

@observer
export class MainNavigator extends Component<MainNavigatorProps, typeof i18n> {
  static contextType = I18nContext;

  declare context: typeof i18n;

  @observable accessor open = false;

  @observable accessor desktop = false;

  desktopMedia?: MediaQueryList;

  componentDidMount() {
    this.desktopMedia = window.matchMedia(DESKTOP_QUERY);
    this.desktopMedia.addEventListener('change', this.updateLayout);
    this.updateLayout();
  }

  componentWillUnmount() {
    this.desktopMedia?.removeEventListener('change', this.updateLayout);
  }

  @action
  updateLayout = () => {
    this.desktop = this.desktopMedia?.matches ?? false;
    if (this.desktop) this.hide();
  };

  toggle = action(() => (this.open = !this.open));

  hide = action(() => (this.open = false));

  render() {
    const { t } = this.context;
    const menu = this.props.menu ?? topNavBarMenu(this.context);

    const navigation = (
      <>
        <NavbarNav className="flex-fill me-auto my-3 lg:my-0 lg:flex-row">
          {menu.map(({ href, title, subs }, index) =>
            subs ? (
              <NavItem key={title}>
                <MainNavigatorMenu
                  id={`main-navigation-${index}`}
                  title={title}
                  desktop={this.desktop}
                  items={subs}
                  pathname={this.props.pathname}
                  onSelect={this.hide}
                />
              </NavItem>
            ) : (
              href && (
                <NavItem key={`${href}-${title}`} as="li">
                  <NavLink
                    className={styles.link}
                    href={href}
                    active={this.props.pathname === href}
                    onClick={this.hide}
                  >
                    {title}
                  </NavLink>
                </NavItem>
              )
            ),
          )}
        </NavbarNav>

        <div className="d-flex justify-content-around gap-5">
          <SearchBar />
          <LanguageMenu />
        </div>
      </>
    );

    return (
      <Navbar theme="dark" className="fixed-top bg-body" expand="lg">
        <Container>
          <NavbarBrand href="/" className="fw-bolder d-flex align-items-center gap-3 text-nowrap">
            <Image width={40} src={DefaultImage} alt={t('open_source_bazaar')} />
            {t('open_source_bazaar')}
          </NavbarBrand>
          <NavbarToggler
            expanded={this.open}
            aria-controls={NAVIGATION_ID}
            aria-label={t('toggle_navigation')}
            onClick={this.toggle}
          />
          {this.desktop ? (
            <div id={NAVIGATION_ID} className="w-100 d-flex align-items-center">
              {navigation}
            </div>
          ) : (
            <Drawer
              id={NAVIGATION_ID}
              title={t('open_source_bazaar')}
              className="w-100"
              bodyClassName="d-flex flex-column"
              placement="end"
              open={this.open}
              onDismiss={this.hide}
            >
              {navigation}
            </Drawer>
          )}
        </Container>
      </Navbar>
    );
  }
}
