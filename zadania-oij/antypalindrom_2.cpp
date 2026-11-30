// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Antypalindrom (ant) - XVI OIJ, I etap
    (inne zadanie niż antypalindrom.cpp z XVII OIJ)

    Obserwacje:
    1. Każdy palindrom długości >= 2 ma w środku palindrom długości 2 ("aa") lub 3 ("aba").
       Zatem słowo jest antypalindromem <=> s[i] != s[i+1] oraz s[i] != s[i+2] dla każdego i.
    2. Fragment antypalindromu też jest antypalindromem, więc dla każdego końca r istnieje
       najmniejszy początek l(r), a dobre są dokładnie fragmenty [l..r] dla l(r) <= l <= r.
    3. l(r) nie maleje: l(r) = max(l(r-1), r gdy s[r] == s[r-1], r-1 gdy s[r] == s[r-2]).
    4. Wynik = suma (r - l(r) + 1) po wszystkich r - może przekroczyć zakres int.
    Złożoność: O(n).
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
    int n = s.size(), l = 0; // l = najmniejszy dobry początek dla bieżącego końca r
    ll res = 0;
    for(int r = 0; r < n; r++){
        if(r >= 1 && s[r] == s[r - 1]) l = max(l, r);     // "aa" kończące się w r
        if(r >= 2 && s[r] == s[r - 2]) l = max(l, r - 1); // "aba" kończące się w r
        res += r - l + 1; // obs. 4
    }
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
