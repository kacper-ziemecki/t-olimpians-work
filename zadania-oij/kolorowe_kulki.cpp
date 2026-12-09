// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kolorowe kulki (kulki) - VIII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Zderzenie zmienia liczności o (-1, -1, +2), więc różnice liczności dowolnych dwóch
       kolorów modulo 3 się nie zmieniają.
    2. Żeby wszystkie kulki miały kolor C, pozostałe dwie liczności muszą spaść do 0,
       więc muszą być przystające modulo 3.
    3. Wyjątek: gdy w pudełku jest tylko jeden kolor, nie ma żadnych zderzeń - osiągalny jest
       tylko ten kolor. W pozostałych przypadkach warunek z p. 2 wystarcza (sprawdzone
       przeszukiwaniem dla małych liczności).
    Złożoność: O(1).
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
    int s[3];
    cin >> s[0] >> s[1] >> s[2];
    int kolorow = (s[0] > 0) + (s[1] > 0) + (s[2] > 0);
    string wynik;
    for(int c = 0; c < 3; c++){
        int a = s[(c + 1) % 3], b = s[(c + 2) % 3];
        bool ok;
        if(a == 0 && b == 0) ok = true;      // już wszystkie w kolorze c
        else if(kolorow == 1) ok = false;    // brak możliwych zderzeń
        else ok = (a - b) % 3 == 0;
        if(ok) wynik += "FZB"[c];
    }
    cout << (wynik.empty() ? "niemozliwe" : wynik) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
