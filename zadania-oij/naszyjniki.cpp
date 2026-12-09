// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Naszyjniki (nas) - III OIG, etap I

    Obserwacje:
    1. Każdy koralik ma jeden z 4 rodzajów (wielkość, odcień). Najmniej segmentów daje
       podział na maksymalne bloki tego samego rodzaju; naszyjnik jest cykliczny, więc
       blok na końcu i na początku napisu to jeden segment.
    2. Jeśli wszystkie koraliki są jednego rodzaju - jeden segment długości całości.
       W przeciwnym razie zaczynamy od pozycji, na której zmienia się rodzaj, i dzielimy
       liniowo.
    3. Remisy: ranga = 2 * (duże) + (jasne) - przy równej długości wybieramy wyższą rangę.
    Złożoność: O(suma długości).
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

int rodzaj(char c){ // 2 * duży + jasny
    char m = tolower(c);
    bool jasny = string("aeiouy").find(m) != string::npos;
    return 2 * (bool)isupper(c) + jasny;
}

void solve(){
    const string nazwa[4] = {"ciemne", "jasne", "CIEMNE", "JASNE"};
    int n;
    cin >> n;
    while(n--){
        string s;
        cin >> s;
        int L = s.size(), start = -1;
        vector<int> r(L);
        for(int i = 0; i < L; i++) r[i] = rodzaj(s[i]);
        for(int i = 0; i < L && start < 0; i++) if(r[i] != r[(i + L - 1) % L]) start = i;
        pair<int, int> naj = {-1, -1}, min_ = {INT_MAX, -1}; // (długość, ranga)
        if(start < 0){ naj = min_ = {L, r[0]}; } // jeden rodzaj w całym naszyjniku
        else{
            for(int k = 0; k < L; ){ // bloki od pozycji start
                int typ = r[(start + k) % L], dl = 0;
                while(k < L && r[(start + k) % L] == typ){ k++; dl++; }
                if(dl > naj.first || (dl == naj.first && typ > naj.second)) naj = {dl, typ};
                if(dl < min_.first || (dl == min_.first && typ > min_.second)) min_ = {dl, typ};
            }
        }
        cout << naj.first << ' ' << nazwa[naj.second] << endl;
        cout << min_.first << ' ' << nazwa[min_.second] << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
