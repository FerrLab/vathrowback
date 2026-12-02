<?php

namespace App\Support;

/**
 * Sorts ICAO aircraft type designators into the groups shown on the fleet slide.
 */
class AircraftCategory
{
    public const NARROW = 'narrow';

    public const WIDE = 'wide';

    public const REGIONAL = 'regional';

    public const GA = 'ga';

    public const OTHER = 'other';

    private const TYPES = [
        self::NARROW => [
            'A318', 'A319', 'A320', 'A321', 'A19N', 'A20N', 'A21N', 'BCS1', 'BCS3',
            'B712', 'B721', 'B722', 'B731', 'B732', 'B733', 'B734', 'B735', 'B736', 'B737', 'B738', 'B739',
            'B37M', 'B38M', 'B39M', 'B3XM', 'B752', 'B753', 'MD80', 'MD81', 'MD82', 'MD83', 'MD87', 'MD88', 'MD90',
            'DC93', 'DC95', 'F100', 'F70', 'C919', 'T204', 'T154', 'T134', 'BA11', 'SU95', 'B701', 'B703', 'DC85', 'DC86', 'DC87',
        ],
        self::WIDE => [
            'A306', 'A30B', 'A310', 'A332', 'A333', 'A338', 'A339', 'A342', 'A343', 'A345', 'A346', 'A359', 'A35K', 'A388', 'A3ST', 'A337',
            'B741', 'B742', 'B743', 'B744', 'B748', 'B74S', 'B74R', 'B74D', 'B762', 'B763', 'B764', 'B772', 'B773', 'B77L', 'B77W', 'B778', 'B779',
            'B788', 'B789', 'B78X', 'BLCF', 'DC10', 'MD11', 'L101', 'IL96', 'IL86', 'IL76', 'A124', 'A225', 'C17', 'C5M', 'CONC', 'A400', 'K35R',
        ],
        self::REGIONAL => [
            'E135', 'E145', 'E45X', 'E170', 'E175', 'E75L', 'E75S', 'E190', 'E195', 'E290', 'E295',
            'CRJ1', 'CRJ2', 'CRJ5', 'CRJ7', 'CRJ9', 'CRJX', 'AT43', 'AT45', 'AT46', 'AT72', 'AT73', 'AT75', 'AT76',
            'DH8A', 'DH8B', 'DH8C', 'DH8D', 'SF34', 'SB20', 'E120', 'E110', 'B190', 'B462', 'B463', 'RJ1H', 'RJ70', 'RJ85',
            'F50', 'F27', 'F28', 'JS41', 'JS32', 'D328', 'J328', 'AN24', 'AN26', 'L410', 'DHC6', 'DHC7', 'SW4', 'C212', 'AN12', 'C130', 'C30J',
        ],
        self::GA => [
            'C150', 'C152', 'C162', 'C170', 'C172', 'C175', 'C177', 'C180', 'C182', 'C185', 'C206', 'C207', 'C208', 'C210', 'C310', 'C337', 'C340', 'C402', 'C414', 'C421',
            'P28A', 'P28B', 'P28R', 'P28T', 'P32R', 'PA18', 'PA24', 'PA31', 'PA32', 'PA34', 'PA38', 'PA44', 'PA46', 'P46T', 'M600',
            'SR20', 'SR22', 'S22T', 'SF50', 'DA20', 'DA40', 'DA42', 'DA50', 'DA62', 'BE20', 'BE33', 'BE35', 'BE36', 'BE55', 'BE58', 'BE60', 'BE9L', 'B350', 'BE40', 'BE99',
            'TBM7', 'TBM8', 'TBM9', 'PC6T', 'PC7', 'PC9', 'PC12', 'PC21', 'PC24', 'M20P', 'M20T', 'DR40', 'RV7', 'RV10', 'J3', 'DV20', 'TOBA', 'TB20', 'TB10', 'DHC2', 'DHC3', 'KODI', 'C82R', 'C72R', 'T206', 'BN2P', 'EVOT',
            'EA50', 'E50P', 'E55P', 'E545', 'E550', 'E35L',
            'C25A', 'C25B', 'C25C', 'C25M', 'C500', 'C501', 'C510', 'C525', 'C550', 'C560', 'C56X', 'C650', 'C680', 'C68A', 'C700', 'C750',
            'CL30', 'CL35', 'CL60', 'GL5T', 'GL7T', 'GLEX', 'GLF4', 'GLF5', 'GLF6', 'G280', 'GA5C', 'GA6C', 'G650', 'LJ35', 'LJ45', 'LJ60', 'LJ75',
            'F2TH', 'F900', 'FA50', 'FA7X', 'FA8X', 'FA6X', 'H25B', 'HA4T', 'HDJT', 'PRM1',
            'B06', 'B407', 'B412', 'B429', 'EC30', 'EC35', 'EC45', 'H125', 'H135', 'H145', 'H160', 'R22', 'R44', 'R66', 'S76', 'S92', 'AS50', 'A109', 'A139', 'UH1', 'H60',
        ],
    ];

    public static function for(?string $icao): string
    {
        static $lookup = null;

        if ($lookup === null) {
            $lookup = [];
            foreach (self::TYPES as $category => $types) {
                foreach ($types as $type) {
                    $lookup[$type] = $category;
                }
            }
        }

        return $lookup[strtoupper(trim((string) $icao))] ?? self::OTHER;
    }
}
