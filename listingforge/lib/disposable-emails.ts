/**
 * Known disposable / throwaway email domains.
 * Extend this list as needed.
 */
export const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com','guerrillamail.com','guerrillamail.org','guerrillamail.net',
  'guerrillamail.de','guerrillamail.biz','guerrillamail.info',
  'tempmail.com','temp-mail.org','throwam.com','throwam.net',
  'yopmail.com','yopmail.fr','yopmail.net',
  'sharklasers.com','guerrillamailblock.com','grr.la','guerrillamail.biz',
  'spam4.me','trashmail.com','trashmail.me','trashmail.net','trashmail.at',
  'trashmail.io','trashmail.org','trash-mail.com','dispostable.com',
  'mailnull.com','spamgourmet.com','spamgourmet.net','spamgourmet.org',
  'maildrop.cc','discard.email','fakeinbox.com','mailnesia.com',
  'mailnull.com','spamherelots.com','spamhereplease.com',
  '10minutemail.com','10minutemail.net','10minutemail.org','10minutemail.co.uk',
  '10minemail.com','10minutemail.de','10minutemail.ru',
  'tempinbox.com','tempr.email','discard.email','filzmail.com',
  'sharklasers.com','getairmail.com','filzmail.com','safetymail.info',
  'fakemail.net','mailtemp.net','mailtemp.org','fakemailgenerator.com',
  'mohmal.com','gufum.com','zetmail.com','boun.cr',
  'armyspy.com','cuvox.de','dayrep.com','einrot.com',
  'fleckens.hu','gustr.com','rhyta.com','superrito.com',
  'teleworm.us','jourrapide.com','spamgourmet.com',
  'getairmail.com','sogetthis.com','spamgourmet.net',
  'mintemail.com','mt2014.com','mt2015.com','dispostable.com',
])

export function isDisposableEmail(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase()
  return !!(domain && DISPOSABLE_DOMAINS.has(domain))
}
