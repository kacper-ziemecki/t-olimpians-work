// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Krzyżówka (krz) - Letni obóz treningowy OIJ 2020, dzień 2

    Obserwacje:
    1. Hasła mają długość <= 10. Kodujemy hasło liczbą: 5 bitów na literę (litera + 1) - 50 bitów.
    2. Wzorzec długości L wyznacza maskę pozycji z literami. Hasło długości L pasuje do wzorca
       <=> (kod hasła AND bity maski) == kod wzorca. Dla danej (L, maska) to jedno AND na hasło.
    3. Zapytania grupujemy po (L, maska) - takich grup jest najwyżej 2^1 + ... + 2^10 < 2048.
       Dla każdej grupy wkładamy kody jej wzorców do tablicy haszującej i przeglądamy wszystkie
       hasła długości L, zliczając trafienia (i pamiętając ostatnie trafione hasło).
    4. Odpowiedź: hasło, gdy pasuje dokładnie jedno, w przeciwnym razie liczba pasujących.
       Wzorzec dłuższy niż 10 nie pasuje do niczego.
    Złożoność: O(liczba grup * N + Q), w praktyce dużo mniej.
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

typedef unsigned long long ull;
const int MAXL = 10;

void solve(){
    int n;
    cin >> n;
    vector<string> words(n);
    vector<vector<pair<ull, int>>> byLen(MAXL + 1); // (kod, numer hasła)
    for(int i = 0; i < n; i++){
        cin >> words[i];
        ull code = 0;
        for(int p = 0; p < (int)words[i].size(); p++) code |= ull(words[i][p] - 'a' + 1) << (5 * p);
        if(words[i].size() <= MAXL) byLen[words[i].size()].pb({code, i});
    }

    int q;
    cin >> q;
    vector<ull> qkey(q);
    vector<int> cnt(q, 0), last(q, -1);
    map<pair<int, int>, vector<int>> groups; // (L, maska) -> zapytania
    for(int i = 0; i < q; i++){
        string w;
        cin >> w;
        if(w.size() > MAXL) continue; // nic nie pasuje
        int mask = 0;
        ull key = 0;
        for(int p = 0; p < (int)w.size(); p++)
            if(w[p] != '?'){ mask |= 1 << p; key |= ull(w[p] - 'a' + 1) << (5 * p); }
        qkey[i] = key;
        groups[{(int)w.size(), mask}].pb(i);
    }

    for(auto &g : groups){
        int L = g.first.first, mask = g.first.second;
        ull bits = 0;
        for(int p = 0; p < L; p++) if(mask >> p & 1) bits |= 31ULL << (5 * p);
        // tablica haszująca z otwartym adresowaniem: kod wzorca -> numer pierwszego zapytania z tym kodem
        int sz = 1;
        while(sz < 2 * (int)g.second.size()) sz <<= 1;
        vector<ull> hk(sz, ~0ULL);
        vector<int> hv(sz, -1);
        auto slot = [&](ull key){
            int h = (int)((key * 0x9E3779B97F4A7C15ULL) >> 40) & (sz - 1);
            while(hk[h] != ~0ULL && hk[h] != key) h = (h + 1) & (sz - 1);
            return h;
        };
        vector<int> rep(g.second.size()); // zapytanie-reprezentant o tym samym kodzie
        for(size_t j = 0; j < g.second.size(); j++){
            int i = g.second[j], h = slot(qkey[i]);
            if(hk[h] == ~0ULL){ hk[h] = qkey[i]; hv[h] = i; }
            rep[j] = hv[h];
        }
        for(auto &w : byLen[L]){ // każde hasło długości L
            int h = slot(w.first & bits);
            if(hv[h] != -1){ cnt[hv[h]]++; last[hv[h]] = w.second; }
        }
        for(size_t j = 0; j < g.second.size(); j++){ // kopiujemy wynik do zapytań o tym samym kodzie
            int i = g.second[j];
            cnt[i] = cnt[rep[j]]; last[i] = last[rep[j]];
        }
    }
    for(int i = 0; i < q; i++){
        if(cnt[i] == 1) cout << words[last[i]] << endl;
        else cout << cnt[i] << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
