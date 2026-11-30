// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zygzak (zyg) - XIV OIJ, II etap

    Obserwacje:
    1. Zygzak kończy się w prawym górnym rogu, więc szerokość q = liczba liter P,
       a wysokość p = liczba liter G - ułamek jest wyznaczony jednoznacznie.
    2. Dla znanych p i q poprawny zygzak jest jeden: z punktu (x, y) idziemy w górę, gdy
       (y + 1) / x <= p / q, czyli (y + 1) * q <= p * x (bez ułamków), w przeciwnym razie w prawo.
    3. Symulujemy ten zygzak i porównujemy z napisem. Zgodny -> wypisujemy p/q podzielone przez nwd,
       inaczej NIE.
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

void solve(){
    string s;
    cin >> s;
    long long p = count(s.begin(), s.end(), 'G'), q = count(s.begin(), s.end(), 'P');
    long long x = 0, y = 0;
    for(char c : s){
        char ok = ((y + 1) * q <= p * x) ? 'G' : 'P'; // ruch prawidłowego zygzaka
        if(c != ok){ cout << "NIE" << endl; return; }
        if(c == 'G') y++; else x++;
    }
    long long g = __gcd(p, q);
    cout << p / g << '/' << q / g << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
