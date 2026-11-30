// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Antypalindrom (ant) - XVII OIJ, III etap

    Obserwacje:
    1. Każdy palindrom długości >= 2 ma w środku palindrom długości 2 ("aa") lub 3 ("aXa").
       Słowo jest dobre <=> każde 3 kolejne litery są parami różne <=> równe litery stoją
       w odległości >= 3.
    2. Jeśli najczęstsza litera słowa długości L występuje M razy, a takich liter jest T, to
       3(M - 1) + T <= L (litera o M wystąpieniach, która pojawia się najpóźniej, zaczyna się
       na pozycji >= T - 1 i potrzebuje jeszcze 3(M - 1) pozycji).
    3. Warunek z obs. 2 wystarcza. Dla ustalonego limitu M bierzemy u[c] = min(cnt[c], M) każdej litery
       (więcej liter nigdy nie szkodzi). Sprawdzamy wszystkie M i wybieramy największe dobre L.
    4. Konstrukcja: M kubełków. Litery z u = M trafiają do każdego kubełka. Pozostałe (malejąco po u,
       więc litery z u = M - 1 zajmują całe "rundy") rozdajemy po kolei do kubełków 0..M-2.
       Z obs. 2 kubełki 0..M-2 mają >= 3 litery, litery w kubełku są różne, a kolejne wystąpienia
       tej samej litery dzieli cały kubełek (>= 3 pozycje). Wynik = sklejenie kubełków.
    Złożoność: O(26 * max cnt + n).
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
    string s;
    cin >> s;
    vector<int> cnt(26, 0);
    for(char c : s) cnt[c - 'a']++;
    int mx = *max_element(cnt.begin(), cnt.end());

    // obs. 3: wybór limitu M
    ll najL = 0;
    int M = 1;
    for(int lim = 1; lim <= mx; lim++){
        ll L = 0;
        int T = 0;
        for(int c = 0; c < 26; c++){
            L += min(cnt[c], lim);
            if(cnt[c] >= lim) T++;
        }
        if(3LL * (lim - 1) + T <= L && L > najL){
            najL = L;
            M = lim;
        }
    }

    // obs. 4: konstrukcja kubełkami
    vector<int> u(26);
    for(int c = 0; c < 26; c++) u[c] = min(cnt[c], M);
    vector<string> kubel(M);
    for(int c = 0; c < 26; c++)
        if(u[c] == M)
            for(int b = 0; b < M; b++) kubel[b] += char('a' + c);

    vector<int> reszta; // litery z 0 < u < M, malejąco po u
    for(int c = 0; c < 26; c++) if(u[c] > 0 && u[c] < M) reszta.pb(c);
    sort(reszta.begin(), reszta.end(), [&](int x, int y){ return u[x] > u[y]; });
    int idx = 0;
    for(int c : reszta)
        for(int j = 0; j < u[c]; j++) kubel[(idx++) % (M - 1)] += char('a' + c); // tu M >= 2

    string wynik;
    for(auto &k : kubel) wynik += k;
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
