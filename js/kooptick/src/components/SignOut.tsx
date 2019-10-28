import React from "react";
import {ServicesConsumer} from "../containers/Serviced";
import {Services} from "../services/services";
import {navigate} from '@reach/router';

export const SignOut = ({redirect}: { redirect: string, path: string }) => (
    <ServicesConsumer>
      {(services: (Services | null)) => (
          services!.auth.signOut().then(() => {
            navigate(redirect).then()
          }) && <div/> || <div/>
      )}
    </ServicesConsumer>
);