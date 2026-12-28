// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zdać semestr (zds) - XXXIV OI, I etap

    Obserwacje:
    1. Ustalony zbiór projektów da się przygotować, gdy robimy je według terminów i dla każdego
       prefiksu suma czasów nie przekracza terminu. Sortujemy więc projekty po t.
    2. Niech brak[j] = c[1] + ... + c[j] - t[j]. Porzucone projekty z pierwszych j muszą mieć
       łączny czas co najmniej brak[j].
    3. Dla zbioru przedmiotów, w których już coś porzuciliśmy, liczy się tylko łączny porzucony
       czas D, im większy, tym lepiej. Z D dojdziemy do pierwszego j, dla którego brak[j] > D.
       Kolejny porzucony projekt musi leżeć na pozycji <= j, więc z nowego przedmiotu bierzemy
       ten o największym c wśród pierwszych j.
    4. dp[maska] = największe D. Pozycję j znajdujemy wyszukiwaniem binarnym w maksimach
       prefiksowych, a najdroższy projekt każdego przedmiotu wśród pierwszych j mamy stablicowany.
    5. Odpowiedź to TAK, gdy dla pewnej maski żaden brak[j] nie przekracza dp[maska].
    Złożoność: O(n log n + nk + 2^k (k + log n)).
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
    int n, k;
    cin >> n >> k;
    vector<int> p(n), kol(n);
    vector<ll> c(n), t(n);
    for(int i = 0; i < n; i++){
        cin >> p[i] >> c[i] >> t[i];
        p[i]--;
        kol[i] = i;
    }
    sort(kol.begin(), kol.end(), [&](int a, int b){ return t[a] < t[b]; });

    vector<ll> brak(n);              // maksimum prefiksowe z suma(c) - t
    vector<int> best(size_t(n) * k); // best[j * k + s] = najdroższy projekt przedmiotu s wśród pozycji 0..j
    ll suma = 0;
    for(int j = 0; j < n; j++){
        int i = kol[j];
        suma += c[i];
        brak[j] = max(suma - t[i], j ? brak[j - 1] : LLONG_MIN);
        for(int s = 0; s < k; s++) best[size_t(j) * k + s] = j ? best[size_t(j - 1) * k + s] : -1;
        int &b = best[size_t(j) * k + p[i]];
        if(b == -1 || c[i] > c[b]) b = i;
    }

    vector<ll> dp(1 << k, -1);
    vector<int> wybor(1 << k, -1);
    dp[0] = 0;
    for(int m = 0; m < (1 << k); m++){
        if(dp[m] < 0) continue;
        int j = upper_bound(brak.begin(), brak.end(), dp[m]) - brak.begin();
        if(j == n){
            vector<int> odp(k, -1);
            for(int x = m; x; ){
                int i = wybor[x];
                odp[p[i]] = i + 1;
                x ^= 1 << p[i];
            }
            cout << "TAK" << endl;
            for(int x : odp) cout << x << endl;
            return;
        }
        for(int s = 0; s < k; s++){
            if(m >> s & 1) continue;
            int i = best[size_t(j) * k + s];
            if(i == -1) continue;
            int nm = m | 1 << s;
            if(dp[m] + c[i] > dp[nm]){
                dp[nm] = dp[m] + c[i];
                wybor[nm] = i;
            }
        }
    }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
