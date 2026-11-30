// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Podzielność (pod) - XVIII OIJ, I etap

    Obserwacje:
    1. Liczymy różne ustawienia WSZYSTKICH cyfr N (zera wiodące dozwolone), które dają liczbę
       podzielną przez K. Różne ustawienia = różne napisy.
    2. N ma co najwyżej 19 cyfr. Zbiór użytych już cyfr opisuje wektor liczności (ile zer, ile jedynek,
       ...), a takich wektorów jest prod(cnt_d + 1) <= 3^9 * 2 = 39366. Kodujemy je w systemie
       mieszanym: stan = suma użyte_d * mn_d.
    3. Budujemy liczbę od lewej: dopisanie cyfry d zmienia resztę r na (10 * r + d) mod K.
       dp[stan][r] = liczba różnych napisów z cyfr "stanu" o reszcie r. Dopisujemy wartości cyfr
       (a nie konkretne kostki), więc każdy napis liczymy dokładnie raz.
    4. Dopisanie cyfry zwiększa numer stanu, więc wystarczy iść po stanach rosnąco.
       Wyniki nie przekraczają 19! ~ 1.2 * 10^17 - long long wystarczy.
    Złożoność: O(S * 10 * K), S <= 39366.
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
    int K;
    cin >> s >> K;
    int cnt[10] = {0};
    for(char c : s) cnt[c - '0']++;

    int mn[10], S = 1; // mn[d] = waga cyfry d w kodowaniu stanu (obs. 2)
    for(int d = 0; d < 10; d++){
        mn[d] = S;
        S *= cnt[d] + 1;
    }

    vector<array<ll, 10>> dp(S); // wyzerowane
    dp[0][0] = 1;                // pusty napis ma resztę 0
    for(int st = 0; st < S; st++)
        for(int d = 0; d < 10; d++){
            if(st / mn[d] % (cnt[d] + 1) == cnt[d]) continue; // wszystkie cyfry d już użyte
            for(int r = 0; r < K; r++)
                if(dp[st][r]) dp[st + mn[d]][(10 * r + d) % K] += dp[st][r]; // obs. 3
        }

    cout << dp[S - 1][0] << endl; // wszystkie cyfry użyte, reszta 0
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
