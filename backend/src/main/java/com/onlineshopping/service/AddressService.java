package com.onlineshopping.service;

import com.onlineshopping.dto.AddressDtos;
import com.onlineshopping.entity.Address;
import com.onlineshopping.entity.User;
import com.onlineshopping.exception.ResourceNotFoundException;
import com.onlineshopping.mapper.EntityMapper;
import com.onlineshopping.repository.AddressRepository;
import com.onlineshopping.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final EntityMapper mapper;

    public AddressService(
            AddressRepository addressRepository,
            UserRepository userRepository,
            EntityMapper mapper
    ) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<AddressDtos.AddressDto> listAddresses(Long userId) {
        return addressRepository.findByUserIdOrderByDefaultAddressDescCreatedAtDesc(userId).stream()
                .map(mapper::toAddressDto)
                .toList();
    }

    @Transactional
    public AddressDtos.AddressDto createAddress(Long userId, AddressDtos.AddressRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        List<Address> existing = addressRepository.findByUserIdOrderByDefaultAddressDescCreatedAtDesc(userId);
        boolean makeDefault = request.defaultAddress() || existing.isEmpty();

        if (makeDefault) {
            clearDefaults(existing);
        }

        Address address = new Address();
        address.setUser(user);
        applyFields(address, request, makeDefault);
        return mapper.toAddressDto(addressRepository.save(address));
    }

    @Transactional
    public AddressDtos.AddressDto updateAddress(Long userId, Long addressId, AddressDtos.AddressRequest request) {
        Address address = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));
        if (request.defaultAddress()) {
            clearDefaults(addressRepository.findByUserIdOrderByDefaultAddressDescCreatedAtDesc(userId));
        }
        applyFields(address, request, request.defaultAddress() || address.isDefaultAddress());
        return mapper.toAddressDto(addressRepository.save(address));
    }

    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        Address address = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));
        addressRepository.delete(address);
    }

    private void clearDefaults(List<Address> addresses) {
        for (Address addr : addresses) {
            if (addr.isDefaultAddress()) {
                addr.setDefaultAddress(false);
            }
        }
    }

    private void applyFields(Address address, AddressDtos.AddressRequest req, boolean isDefault) {
        address.setFullName(req.fullName().trim());
        address.setPhone(req.phone().trim());
        address.setAddressLine(req.addressLine().trim());
        address.setCity(req.city().trim());
        address.setState(req.state().trim());
        address.setPostalCode(req.postalCode().trim());
        address.setCountry(req.country() != null && !req.country().isBlank() ? req.country().trim() : "India");
        address.setLabel(req.label() != null && !req.label().isBlank() ? req.label().trim() : "Home");
        address.setDefaultAddress(isDefault);
    }
}
