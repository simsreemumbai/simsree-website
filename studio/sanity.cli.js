import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'go86psxs',
    dataset: 'production'
  },
  // Hosted Studio address: https://simsree.sanity.studio
  studioHost: 'simsree',
  deployment: {
    appId: 'qkkf74td42k97g8nzblbvkix',
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
