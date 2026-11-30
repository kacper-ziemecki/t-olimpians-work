// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pole figury II (pol) - XIX OIJ, I etap

    Obserwacje:
    1. Figura jest wielokątem o bokach wzdłuż linii kratki, więc liczba kratek w środku
       to po prostu jego pole.
    2. Pole liczymy wzorem "trapezów" (szczególny przypadek wzoru Gaussa): idąc po obwodzie
       pamiętamy wysokość y; każdy ruch w prawo dodaje y, a każdy ruch w lewo odejmuje y.
       Wynik to pole ze znakiem (znak zależy od kierunku obchodzenia) - bierzemy moduł.
    3. Pole do ok. (2.5 * 10^5)^2 - long long.
    Złożoność: O(długość opisu).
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
    ll y = 0, pole = 0;
    for(char c : s){
        if(c == 'G') y++;
        else if(c == 'D') y--;
        else if(c == 'P') pole += y; // obs. 2
        else pole -= y;              // 'L'
    }
    cout << llabs(pole) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
