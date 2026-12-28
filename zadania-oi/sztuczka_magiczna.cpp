// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sztuczka magiczna (szt) - XXXIV OI, I etap

    Obserwacje:
    1. Końcowy ciąg to podział na spójne kawałki o równej sumie d, więc d dzieli sumę S,
       a liczba kopii to S / d.
    2. Podział na kawałki o sumie d istnieje, gdy wśród sum prefiksowych są wszystkie
       wielokrotności d, czyli gdy dokładnie S / d sum prefiksowych dzieli się przez d
       (sumy są różne, bo liczby są dodatnie).
    3. Suma prefiksowa p dzieli się przez dzielnik d liczby S dokładnie wtedy, gdy d | nwd(p, S).
       Zliczamy więc wartości nwd(p, S), a potem dla każdego dzielnika d sumujemy liczniki jego
       wielokrotności. Robimy to po kracie dzielników: dla każdej liczby pierwszej q | S
       od największych d dodajemy licznik[d * q] do licznik[d].
    4. S <= 10^12, więc dzielników jest co najwyżej 6720.
    Złożoność: O(sqrt(S) + n log S).
*/
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef long long ll;

void solve(){
    int n;
    cin >> n;
    vector<ll> p(n);
    ll s = 0;
    for(int i = 0; i < n; i++){
        ll a;
        cin >> a;
        s += a;
        p[i] = s;
    }

    vector<ll> dz, pierwsze;
    for(ll d = 1; d * d <= s; d++)
        if(s % d == 0){
            dz.pb(d);
            if(d * d != s) dz.pb(s / d);
        }
    sort(dz.begin(), dz.end());
    ll r = s;
    for(ll q = 2; q * q <= r; q++)
        if(r % q == 0){
            pierwsze.pb(q);
            while(r % q == 0) r /= q;
        }
    if(r > 1) pierwsze.pb(r);

    auto nr = [&](ll d){ return lower_bound(dz.begin(), dz.end(), d) - dz.begin(); };
    vector<int> ile(dz.size(), 0);
    for(ll x : p) ile[nr(__gcd(x, s))]++;
    for(ll q : pierwsze)
        for(int i = (int)dz.size() - 1; i >= 0; i--)
            if((s / dz[i]) % q == 0) ile[i] += ile[nr(dz[i] * q)];

    for(size_t i = 0; i < dz.size(); i++) // najmniejsze d daje najwięcej kopii
        if(ile[i] == s / dz[i]){
            cout << s / dz[i] << endl;
            return;
        }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
