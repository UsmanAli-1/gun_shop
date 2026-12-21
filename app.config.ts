// Brand settings — change the name, contact details and navigation here.
export default defineAppConfig({
  brand: {
    name: 'Ironvale Arms',
    short: 'Ironvale',
    tagline: 'Built to carry. Tested to hold.',
    email: 'support@ironvale.example',
    phone: '+1 (555) 014-2260',
    hours: 'Mon–Fri, 9am–6pm',
    freeShippingOver: 300,
    currency: 'USD',
    socials: [
      { label: 'Instagram', href: 'https://instagram.com' },
      { label: 'YouTube', href: 'https://youtube.com' },
      { label: 'Facebook', href: 'https://facebook.com' },
      { label: 'X', href: 'https://x.com' },
    ],
    firearmNotice:
      'Firearms are shipped to a licensed dealer in your area for transfer. Age, ID and background checks apply under local law.',
  },
})
