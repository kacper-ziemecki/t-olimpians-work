// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Reakcje chemiczne (rea) - II OIG, etap I

    Obserwacje:
    1. Związki posiadane są w nieskończonej ilości, więc nic się nie zużywa - reakcję
       można przeprowadzić, gdy mamy wszystkie jej substraty, i opłaca się zrobić to zawsze.
    2. Dla każdej reakcji pamiętamy liczbę brakujących substratów. Przeglądamy (BFS) związki
       w kolejności ich zdobywania; zdobyty związek zmniejsza licznik reakcji, w których
       jest substratem. Gdy licznik spadnie do 0, dodajemy produkty, których jeszcze nie mamy.
    3. Listy "związek -> reakcje" trzymamy w jednej tablicy (zliczanie), bo n <= 10^6.
    Złożoność: O(n + suma s_j + suma p_j).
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

void solve(){
    int n, k, r;
    cin >> n >> k >> r;
    vector<char> mam(n + 1, 0);
    vector<int> kol; // kolejka zdobytych związków
    kol.reserve(n);
    for(int i = 0; i < k; i++){
        int a;
        cin >> a;
        mam[a] = 1;
        kol.pb(a);
    }
    vector<int> sub, prod, os(r + 1, 0), op(r + 1, 0), brak(r);
    for(int j = 0; j < r; j++){
        int s, p, c;
        cin >> s;
        brak[j] = s;
        for(int i = 0; i < s; i++){ cin >> c; sub.pb(c); }
        cin >> p;
        for(int i = 0; i < p; i++){ cin >> c; prod.pb(c); }
        os[j + 1] = sub.size();
        op[j + 1] = prod.size();
    }
    // gdzie[start[c] .. start[c + 1]) - reakcje, w których c jest substratem
    vector<int> start(n + 2, 0), gdzie(sub.size());
    for(int c : sub) start[c + 1]++;
    for(int c = 1; c <= n + 1; c++) start[c] += start[c - 1];
    vector<int> poz(start.begin(), start.end() - 1);
    for(int j = 0; j < r; j++)
        for(int i = os[j]; i < os[j + 1]; i++) gdzie[poz[sub[i]]++] = j;
    int wynik = 0;
    for(size_t q = 0; q < kol.size(); q++){
        int c = kol[q];
        for(int i = start[c]; i < start[c + 1]; i++){
            int j = gdzie[i];
            if(--brak[j] > 0) continue;
            // reakcja j jest możliwa - zbieramy produkty
            for(int t = op[j]; t < op[j + 1]; t++)
                if(!mam[prod[t]]){
                    mam[prod[t]] = 1;
                    wynik++;
                    kol.pb(prod[t]);
                }
        }
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
