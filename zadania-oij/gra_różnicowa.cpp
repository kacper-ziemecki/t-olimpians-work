// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Gra różnicowa (grr) - XI OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Różnica dwóch liczb dzieli się przez p wtedy i tylko wtedy, gdy liczby mają tę samą resztę mod p.
    2. Antek wygrywa na pewno, gdy wybierze liczbę, której reszty z dzielenia przez p nie ma
       żadna inna liczba ciągu (Basia nie ma wtedy dobrej odpowiedzi).
    3. Zliczamy reszty i liczymy elementy o reszcie występującej dokładnie raz.
    Złożoność: O(n + p).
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
    int n, p;
    cin >> n >> p;
    vector<int> r(n), cnt(p, 0);
    for(int i = 0; i < n; i++){
        long long a;
        cin >> a;
        r[i] = a % p;
        cnt[r[i]]++;
    }
    int wynik = 0;
    for(int i = 0; i < n; i++) if(cnt[r[i]] == 1) wynik++;
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
