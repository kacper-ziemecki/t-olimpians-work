// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Podzielność przez 9 (pod) - XVII OIJ, I etap (zadanie otwarte)

    Obserwacje:
    1. Liczba dzieli się przez 9 <=> suma jej cyfr dzieli się przez 9. Niech r = (suma cyfr) mod 9.
       Gdy r = 0, wypisujemy N bez zmian.
    2. W przeciwnym razie zmieniamy jedną cyfrę d na d' z d' = d - r (mod 9).
       Dla ostatniej cyfry zawsze się da: d' = d - r, gdy d >= r, a w przeciwnym razie d' = d - r + 9 <= 8.
       Pierwsza cyfra zostaje bez zmian, więc nie powstanie zero wiodące.
    3. Wyjątek: N jednocyfrowe (1..8) - jedyna cyfra nie może stać się zerem, więc wynikiem jest 9.
    4. N <= 10^18 ma do 19 cyfr - wygodnie trzymać je jako napis.
    Złożoność: O(liczba cyfr).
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
    int r = 0;
    for(char c : s) r += c - '0';
    r %= 9; // reszta z dzielenia przez 9 (obs. 1)

    if(r != 0){
        if(s.size() == 1) s = "9"; // obs. 3
        else{
            int d = s.back() - '0';      // zmieniamy ostatnią cyfrę (obs. 2)
            d = (d >= r) ? d - r : d - r + 9;
            s.back() = '0' + d;
        }
    }
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
